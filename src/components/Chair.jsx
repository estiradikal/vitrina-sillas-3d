import { Html, useGLTF } from '@react-three/drei';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import { Fragment, useEffect, useMemo, useRef } from 'react';
import {
  DataTexture,
  MathUtils,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
  Vector3,
} from 'three';
import { useConfigStore } from '../store/useConfigStore';
import { PartLabel } from './PartLabel';
import { ExplosionAudio } from './ExplosionAudio';
import { CHAIR_PART_DETAILS } from './chairPartDetails';
import { createChairFinish, setFabricColor } from './chairFinishMaterials';
import { settlePartSpring, stepPartSpring } from './explosionPhysics';
import {
  CHAIR_MODELS,
  HOTSPOT_MESHES,
  getFitDistance,
  prepareChair,
} from './chairExplosion';

// --- Introducción a Blender ---
const GAMER_TELA = new Set([
  'Chair_Seat_Cloth_0',
  'Chair_BackRest_Cloth_0',
  'HipRest1_Cloth_0',
  'HeadRest1_Cloth_0',
  'Chair_LegRest_Cloth_0',
]);

const ERGO_TELA = new Set([
  'Ergo_Asiento',
  'Ergo_Espaldar',
]);

const ERGO_ESTRUCTURA = new Set([
  'Ergo_Base',
  'Ergo_Carcasa_Asiento',
  'Ergo_Collar_Columna',
  'Ergo_Placa_Asiento',
  'Ergo_Soporte_Reposabrazos',
  'Ergo_Soporte_Respaldo',
]);

const TUBOS_METAL_FIJO = new Set([
  'Ergo_Tubo_Soporte',
  'Ergo_Tubo_Superior',
  'Chair_suspension_Aluminium_0',
  'Chair_Pedestal_Aluminium_0',
  'Chair_Height_Adjustable_Plastic_0',
]);

const GAMER_ESTRUCTURA_PREFIXES = [
  'Left_Hand_Rest_',
  'Right_Hand_Rest_',
  'Chair_Base_',
  'Chair_suspension_',
  'Chair_Pedestal_',
  'Chair_Height_Adjustable_',
  'Wheel_',
];

function getPartType(name) {
  if (TUBOS_METAL_FIJO.has(name)) return 'metal-fijo';
  if (name === 'Tela' || ERGO_TELA.has(name)) return 'tela';
  if (GAMER_TELA.has(name)) return 'cuero';
  if (
    name === 'Estructura' ||
    ERGO_ESTRUCTURA.has(name) ||
    name.startsWith('Ergo_Reposabrazos_') ||
    name.startsWith('Ergo_Rueda_') ||
    GAMER_ESTRUCTURA_PREFIXES.some((prefix) => name.startsWith(prefix))
  ) {
    return 'estructura';
  }
  return null;
}

function cloneMaterial(material) {
  return Array.isArray(material)
    ? material.map((item) => item.clone())
    : material.clone();
}

function withoutTextureMaps(material) {
  ['map', 'alphaMap', 'aoMap', 'emissiveMap', 'metalnessMap', 'normalMap', 'roughnessMap'].forEach((property) => {
    if (property in material) material[property] = null;
  });
}

let fabricTexture;
let leatherTexture;
let metalTexture;
let woodTexture;
let plasticTexture;

function createTexture(size, repeat, pixelColor) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const offset = (y * size + x) * 4;
      const value = pixelColor(x, y);
      data[offset] = value;
      data[offset + 1] = value;
      data[offset + 2] = value;
      data[offset + 3] = 255;
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.needsUpdate = true;
  return texture;
}

function getFabricTexture() {
  if (!fabricTexture) {
    fabricTexture = createTexture(64, 18, (x, y) => {
      const warp = x % 6 === 0 ? -24 : 0;
      const weft = y % 5 === 0 ? -18 : 0;
      const thread = ((x * 17 + y * 13) % 9) - 4;
      return Math.max(145, Math.min(235, 210 + warp + weft + thread));
    });
  }
  return fabricTexture;
}

function getLeatherTexture() {
  if (!leatherTexture) {
    leatherTexture = createTexture(96, 7, (x, y) => {
      const grain = ((x * 37 + y * 57 + x * y * 3) % 23) - 11;
      const pore = (x * 11 + y * 7) % 19 === 0 ? -34 : 0;
      return Math.max(155, Math.min(238, 222 + grain + pore));
    });
  }
  return leatherTexture;
}

function getMetalTexture() {
  if (!metalTexture) {
    metalTexture = createTexture(96, 10, (x, y) => {
      const brush = ((x * 9 + y * 3) % 15) - 7;
      const line = y % 12 === 0 ? -16 : 0;
      return Math.max(145, Math.min(245, 218 + brush + line));
    });
  }
  return metalTexture;
}

function getWoodTexture() {
  if (!woodTexture) {
    woodTexture = createTexture(128, 5, (x, y) => {
      const wave = Math.sin((x + Math.sin(y * 0.22) * 9) * 0.22) * 32;
      const knot = (x * 7 + y * 13) % 41 === 0 ? -30 : 0;
      return Math.max(105, Math.min(245, 198 + wave + knot));
    });
  }
  return woodTexture;
}

function getPlasticTexture() {
  if (!plasticTexture) {
    plasticTexture = createTexture(64, 12, (x, y) => {
      const grain = ((x * 29 + y * 17) % 13) - 6;
      return Math.max(185, Math.min(230, 212 + grain));
    });
  }
  return plasticTexture;
}

function applyFabricMaterial(material, colorTela) {
  withoutTextureMaps(material);
  material.map = getFabricTexture();
  material.color.set(colorTela);
  material.metalness = 0;
  material.roughness = 0.86;
}

function applyLeatherMaterial(material, colorTela) {
  withoutTextureMaps(material);
  material.map = getLeatherTexture();
  material.color.set(colorTela);
  material.metalness = 0.02;
  material.roughness = 0.34;
  if ('clearcoat' in material) {
    material.clearcoat = 0.35;
    material.clearcoatRoughness = 0.2;
  }
}

function applyMetalMaterial(material) {
  withoutTextureMaps(material);
  material.map = getMetalTexture();
  material.color.set('#b9bec6');
  material.metalness = 0.92;
  material.roughness = 0.2;
}

function applyStructureMaterial(material, materialPatas) {
  withoutTextureMaps(material);
  if (materialPatas === 'Metal') {
    applyMetalMaterial(material);
  } else if (materialPatas === 'Madera') {
    material.map = getWoodTexture();
    material.color.set('#8B4513');
    material.metalness = 0;
    material.roughness = 0.68;
  } else if (materialPatas === 'Plastico') {
    material.map = getPlasticTexture();
    material.color.set('#222222');
    material.metalness = 0.05;
    material.roughness = 0.46;
  }
}

function applyChairMaterial(material, type, colorTela, materialPatas) {
  if (type === 'metal-fijo') {
    applyMetalMaterial(material);
  } else if (type === 'tela') {
    applyFabricMaterial(material, colorTela);
  } else if (type === 'cuero') {
    applyLeatherMaterial(material, colorTela);
  } else {
    applyStructureMaterial(material, materialPatas);
  }
  material.needsUpdate = true;
}

function applyChairFinish(part, finishMaterial, acabado, baseName, colorTela, materialPatas) {
  const { mesh, original, type } = part;
  const isFabric = type === 'tela' || type === 'cuero';
  const useFinish = finishMaterial && (acabado === 'matcap' ? mesh.name === baseName : isFabric);
  mesh.material = useFinish ? finishMaterial : original;
  if (!useFinish) {
    const materials = Array.isArray(original) ? original : [original];
    for (const material of materials) applyChairMaterial(material, type, colorTela, materialPatas);
  }
}

const HOTSPOTS = [
  CHAIR_PART_DETAILS.ergo.Ergo_Espaldar,
  { title: 'Asiento Premium', text: 'Espuma viscoelástica de alta densidad.' },
  { title: 'Base de Acero', text: 'Estructura resistente con ruedas silenciosas.' },
];

const EXPLOSION_EMITTERS = {
  ergo: 'Ergo_Reposabrazos_Der',
  gamer: 'Right_Hand_Rest_Plastic_0',
};

export function Chair({ variant, controlsRef, activePart, onSelectPart, playExplosion, createTslMaterial, ...props }) {
  const { scene: source } = useGLTF(CHAIR_MODELS[variant]);
  const { colorTela, materialPatas, acabado, isExploded, setActiveHotspot } = useConfigStore();
  const { scene, parts, assembledBounds, explodedBounds, orbitPivot, configurableMaterials } = useMemo(() => {
    const chair = prepareChair(source, variant);
    const materials = [];
    for (const { mesh } of chair.parts.values()) {
      const type = getPartType(mesh.name);
      if (!type) continue;
      const original = cloneMaterial(mesh.material);
      mesh.material = original;
      materials.push({ mesh, original, type });
    }
    return { ...chair, configurableMaterials: materials };
  }, [source, variant]);
  const finishMaterial = useMemo(
    () => createChairFinish(acabado, createTslMaterial),
    [acabado, createTslMaterial],
  );
  const groupRef = useRef();
  const springPose = useRef({ parts: null, settledTarget: null });
  const fitDistance = useRef(null);
  const cameraOffset = useRef(new Vector3());
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const selected = parts.get(activePart);
  const emitter = parts.get(EXPLOSION_EMITTERS[variant]);

  useEffect(() => {
    setFabricColor(finishMaterial, colorTela);
    const baseName = HOTSPOT_MESHES[variant][2];
    for (const part of configurableMaterials) {
      applyChairFinish(part, finishMaterial, acabado, baseName, colorTela, materialPatas);
    }
    invalidate();
  }, [configurableMaterials, finishMaterial, acabado, variant, colorTela, materialPatas, invalidate]);

  useEffect(() => { invalidate(); }, [isExploded, invalidate]);
  useEffect(() => () => finishMaterial?.dispose(), [finishMaterial]);

  useEffect(() => () => {
    for (const { original } of configurableMaterials) {
      const materials = Array.isArray(original) ? original : [original];
      for (const material of materials) material.dispose();
    }
  }, [configurableMaterials]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !size.width || !size.height) return;

    const group = groupRef.current;
    group.updateWorldMatrix(true, false);
    const box = (isExploded ? explodedBounds : assembledBounds).clone().applyMatrix4(group.matrixWorld);
    const pivot = orbitPivot.clone().applyMatrix4(group.matrixWorld);
    const offset = camera.position.clone().sub(controls.target);
    const distance = getFitDistance(box, camera, offset.clone().normalize(), pivot);

    fitDistance.current = Math.max(controls.minDistance, distance);
    controls.maxDistance = Math.max(offset.length(), fitDistance.current);
    controls.target.copy(pivot);
    camera.position.copy(pivot).add(offset);
    controls.update();
    invalidate();
  }, [assembledBounds, explodedBounds, orbitPivot, camera, controlsRef, size, isExploded, invalidate]);

  useFrame((state, delta) => {
    const step = Math.min(delta, 1 / 30);
    const distance = fitDistance.current;
    const controls = controlsRef.current;
    if (distance !== null && controls) {
      // Ajusta el radio sobre el ángulo actual, incluso si el usuario está girando.
      const offset = cameraOffset.current.subVectors(camera.position, controls.target);
      const next = MathUtils.damp(offset.length(), distance, 9, step);
      if (Math.abs(next - distance) < 0.005) {
        offset.setLength(distance);
        controls.maxDistance = distance;
        fitDistance.current = null;
      } else {
        offset.setLength(next);
        state.invalidate();
      }
      camera.position.copy(controls.target).add(offset);
    }

    const target = isExploded ? 1 : 0;
    if (springPose.current.parts !== parts) {
      springPose.current = { parts, settledTarget: target };
      if (isExploded) {
        for (const { mesh, assembled, travel, spring } of parts.values()) {
          settlePartSpring(spring, target);
          mesh.position.copy(assembled).add(travel);
        }
      }
      return;
    }
    if (springPose.current.settledTarget === target) return;

    let moving = false;
    const seconds = Math.min(delta, 0.1);
    for (const { mesh, assembled, travel, spring } of parts.values()) {
      stepPartSpring(spring, target, seconds);
      mesh.position.copy(assembled).addScaledVector(travel, spring.position);
      if (spring.position !== target || spring.velocity !== 0) moving = true;
    }

    if (moving) {
      springPose.current.settledTarget = null;
      state.invalidate();
    } else {
      springPose.current.settledTarget = target;
    }
  }, -0.5);

  function selectMeshPart(event) {
    const name = event.object.name;
    if (event.delta > 5 || !parts.has(name)) return;
    event.stopPropagation();
    onSelectPart(name);
  }

  return (
    <group ref={groupRef} {...props}>
      <primitive object={scene} onClick={isExploded ? selectMeshPart : undefined} />
      {emitter && <ExplosionAudio emitter={emitter} playRef={playExplosion} />}

      {isExploded && selected && createPortal(
        <PartLabel part={selected} details={CHAIR_PART_DETAILS[variant][activePart]} />,
        selected.mesh,
      )}

      {!isExploded && HOTSPOTS.map((hotspot, index) => {
        const { mesh, anchor } = parts.get(HOTSPOT_MESHES[variant][index]);
        return (
          <Fragment key={hotspot.title}>
            {createPortal(
              <Html position={anchor} center>
                <button
                  className="hotspot-btn"
                  aria-label={hotspot.title}
                  onClick={() => setActiveHotspot(hotspot)}
                />
              </Html>,
              mesh,
            )}
          </Fragment>
        );
      })}
    </group>
  );
}

useGLTF.preload(CHAIR_MODELS.ergo);
useGLTF.preload(CHAIR_MODELS.gamer);
