import { MathUtils, Spherical } from 'three';

const ROTATION_STEP = Math.PI / 18;

export function orbitWithKeyboard(event, controls) {
  if (!controls || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;

  const offset = controls.object.position.clone().sub(controls.target);
  const orbit = new Spherical().setFromVector3(offset);
  switch (event.key) {
    case 'ArrowLeft': orbit.theta -= ROTATION_STEP; break;
    case 'ArrowRight': orbit.theta += ROTATION_STEP; break;
    case 'ArrowUp': orbit.phi -= ROTATION_STEP; break;
    case 'ArrowDown': orbit.phi += ROTATION_STEP; break;
    case '+':
    case '=': orbit.radius *= 0.9; break;
    case '-': orbit.radius /= 0.9; break;
    default: return;
  }

  event.preventDefault();
  orbit.makeSafe();
  orbit.radius = MathUtils.clamp(orbit.radius, controls.minDistance, controls.maxDistance);
  controls.object.position.copy(offset.setFromSpherical(orbit)).add(controls.target);
  controls.update();
}
