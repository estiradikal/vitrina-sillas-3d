import { Box3, Matrix3, Vector3 } from 'three';
import { createPartSpring } from './explosionPhysics.js';

export const CHAIR_MODELS = {
  ergo: '/models/chair.glb?v=ergo-exploded-v1',
  gamer: '/models/chair-gamer.glb?v=gamer-materials-v9',
};

const COLUMN_MESHES = {
  ergo: 'Ergo_Tubo_Soporte',
  gamer: 'Chair_Pedestal_Aluminium_0',
};

// Desplazamientos en los ejes de cada silla, antes de girarla para presentarla.
const EXPLODED_OFFSETS = {
  ergo: {
    Ergo_Espaldar: [0.25, 0.23, 0.25],
    Ergo_Respaldo_Estructura: [-0.25, 0.31, -0.16],
    Ergo_Asiento: [0.02, 0.06, 0.25],
    Ergo_Reposabrazos_Izq: [-0.27, 0.02, 0.09],
    Ergo_Reposabrazos_Der: [0.27, 0.02, 0.09],
    Ergo_Soporte_Reposabrazos: [0, -0.10, -0.38],
    Ergo_Soporte_Respaldo: [-0.28, 0.26, -0.13],
    Ergo_Placa_Asiento: [0.04, -0.03, 0.08],
    Ergo_Carcasa_Asiento: [-0.03, -0.09, 0.13],
    Ergo_Tubo_Superior: [0, -0.11, 0.02],
    Ergo_Collar_Columna: [0.18, -0.14, 0.06],
    Ergo_Tubo_Soporte: [0, -0.14, 0.01],
    Ergo_Base: [0, -0.17, 0],
    Ergo_Rueda_1: [-0.22, -0.27, 0.10],
    Ergo_Rueda_2: [-0.20, -0.20, -0.17],
    Ergo_Rueda_3: [0, -0.31, 0.15],
    Ergo_Rueda_4: [0.20, -0.20, -0.17],
    Ergo_Rueda_5: [0.22, -0.27, 0.10],
  },
  gamer: {
    Chair_BackRest_Cloth_0: [0.25, 0.62, 0.14],
    HipRest1_Cloth_0: [-0.33, 0.70, -0.32],
    HeadRest1_Cloth_0: [-0.49, 0.84, -0.23],
    Chair_Seat_Cloth_0: [-0.02, 0.31, -0.27],
    Chair_Seat_Plastic_0: [0, 0.21, -0.19],
    Chair_Seat_Aluminium_0: [0, 0.074, -0.17],
    Left_Hand_Rest_Plastic_0: [-0.31, 0.06, -0.04],
    Right_Hand_Rest_Plastic_0: [0.31, 0.06, -0.04],
    Chair_Back_Hinge_Plastic_0: [-0.36, 0.43, 0.33],
    Chair_Seat_Hinge1_Plastic_0: [0.34, 0.46, 0.12],
    Chair_Back_Axis_Aluminium_0: [0.26, 0.60, 0.30],
    Chair_Back_Adjustable_Aluminium_0: [0.42, 0.41, -0.08],
    Chair_LegRest_Cloth_0: [0.32, -0.12, -0.44],
    LegRest_Slider_Aluminium_0: [0.24, -0.04, -0.40],
    Chair_Height_Adjustable_Plastic_0: [-0.35, -0.13, 0.03],
    Chair_Pedestal_Aluminium_0: [0, -0.03, 0],
    Chair_suspension_Aluminium_0: [0, -0.17, 0],
    Chair_Base_Aluminium_0: [0, -0.34, 0],
    Wheel_1_Aluminium_0: [-0.30, -0.43, -0.08],
    Wheel_2_Aluminium_0: [-0.22, -0.36, 0.21],
    Wheel_3_Aluminium_0: [0.22, -0.36, 0.21],
    Wheel_4_Aluminium_0: [0.30, -0.43, -0.08],
    Wheel_5_Aluminium_0: [0, -0.49, -0.25],
  },
};

export const HOTSPOT_MESHES = {
  ergo: ['Ergo_Espaldar', 'Ergo_Asiento', 'Ergo_Base'],
  gamer: ['Chair_BackRest_Cloth_0', 'Chair_Seat_Cloth_0', 'Chair_Base_Aluminium_0'],
};

export function prepareChair(source, variant) {
  const scene = source.clone();
  const assembledBounds = new Box3();
  const explodedBounds = new Box3();
  const orbitPivot = new Vector3();
  const parts = new Map();
  const size = new Vector3();
  scene.updateMatrixWorld(true);

  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;

    const offset = new Vector3(...EXPLODED_OFFSETS[variant][mesh.name]);
    const assembled = mesh.position.clone();
    // La jerarquía del GLB gamer incluye escalas y un reposabrazos espejado.
    const parentToLocal = new Matrix3().setFromMatrix4(mesh.parent.matrixWorld).invert();
    const travel = offset.clone().applyMatrix3(parentToLocal);

    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const box = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
    assembledBounds.union(box);
    if (mesh.name === COLUMN_MESHES[variant]) box.getCenter(orbitPivot);

    const anchor = box.getCenter(new Vector3());
    anchor.z = variant === 'gamer' ? box.min.z : box.max.z;
    parts.set(mesh.name, { mesh, assembled, travel, anchor: mesh.worldToLocal(anchor), diagonal: box.getSize(size).length() });
    explodedBounds.union(box.translate(offset));
  });

  const chairDiagonal = assembledBounds.getSize(size).length();
  for (const part of parts.values()) {
    const mass = 0.65 + 1.3 * part.diagonal / chairDiagonal;
    part.spring = createPartSpring(mass);
  }

  orbitPivot.y = (assembledBounds.min.y + assembledBounds.max.y) / 2;
  return { scene, parts, assembledBounds, explodedBounds, orbitPivot };
}

export function getFitDistance(box, camera, direction, pivot) {
  const right = new Vector3().crossVectors(camera.up, direction).normalize();
  const up = new Vector3().crossVectors(direction, right);
  const vertical = Math.tan(camera.getEffectiveFOV() * Math.PI / 360);
  const horizontal = vertical * camera.aspect;
  const corner = new Vector3();
  let distance = 0;

  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        corner.set(x, y, z).sub(pivot);
        const width = Math.abs(corner.dot(right)) / horizontal;
        const height = Math.abs(corner.dot(up)) / vertical;
        distance = Math.max(distance, corner.dot(direction) + 1.2 * Math.max(width, height));
      }
    }
  }

  return distance;
}
