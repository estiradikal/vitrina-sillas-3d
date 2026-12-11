import { Color, DataTexture, DoubleSide, LinearFilter, MeshMatcapMaterial, ShaderMaterial, SRGBColorSpace } from 'three';

export const WEAVE_REPEATS = 88;

const fabricVertex = /* glsl */ `
  varying vec2 fabricUv;
  varying vec3 fabricNormal;

  void main() {
    fabricUv = uv;
    fabricNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fabricFragment = /* glsl */ `
  uniform vec3 fabricColor;
  varying vec2 fabricUv;
  varying vec3 fabricNormal;

  void main() {
    vec2 cell = fabricUv * ${WEAVE_REPEATS}.0;
    vec2 threads = pow(max(sin(fract(cell) * 3.14159265), 0.0), vec2(2.0));
    float warpOver = mod(floor(cell.x) + floor(cell.y), 2.0);
    float weave = mix(threads.x, threads.y, warpOver);
    vec2 footprint = fwidth(cell);
    weave = mix(weave, 0.5, smoothstep(0.25, 0.75, max(footprint.x, footprint.y)));
    vec3 normal = normalize(fabricNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    float light = 0.58 + 0.48 * max(dot(normal, normalize(vec3(-0.35, 0.65, 0.7))), 0.0);
    gl_FragColor = vec4((fabricColor + 0.015) * mix(0.56, 1.24, weave) * light, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

let chromeMatcap;

function getChromeMatcap() {
  if (chromeMatcap) return chromeMatcap;

  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const x = 2 * col / (size - 1) - 1;
      const y = 2 * row / (size - 1) - 1;
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      const horizon = y + 0.22 * x;
      const softbox = Math.exp(-((horizon - 0.36) ** 2 / 0.07 + (x + 0.24) ** 2 / 0.84));
      const strip = Math.exp(-((horizon + 0.32) ** 2 / 0.008));
      const rim = (1 - z) ** 3;
      const intensity = 40 + 185 * softbox + 143 * strip + 78 * rim;
      const offset = (row * size + col) * 4;
      pixels[offset] = Math.min(255, intensity);
      pixels[offset + 1] = Math.min(255, intensity + 7);
      pixels[offset + 2] = Math.min(255, intensity + 17);
      pixels[offset + 3] = 255;
    }
  }

  chromeMatcap = new DataTexture(pixels, size, size);
  chromeMatcap.colorSpace = SRGBColorSpace;
  chromeMatcap.magFilter = LinearFilter;
  chromeMatcap.minFilter = LinearFilter;
  chromeMatcap.needsUpdate = true;
  return chromeMatcap;
}

export function createChairFinish(acabado, createTslMaterial) {
  if (acabado === 'tsl') return createTslMaterial?.();
  if (acabado === 'matcap') return new MeshMatcapMaterial({ matcap: getChromeMatcap() });
  if (acabado === 'glsl') {
    return new ShaderMaterial({
      side: DoubleSide,
      uniforms: { fabricColor: { value: new Color() } },
      vertexShader: fabricVertex,
      fragmentShader: fabricFragment,
    });
  }
  return null;
}

export function setFabricColor(finishMaterial, color) {
  if (finishMaterial?.isShaderMaterial) finishMaterial.uniforms.fabricColor.value.set(color);
  if (finishMaterial?.isNodeMaterial) finishMaterial.color.set(color);
}
