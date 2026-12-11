import { Component, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide } from 'three';
import { MeshBasicNodeMaterial, MeshStandardNodeMaterial, WebGPURenderer } from 'three/webgpu';
import { materialColor, mix, uv } from 'three/tsl';
import ChairViewer from './ChairViewer';
import { WEAVE_REPEATS } from './chairFinishMaterials';

function createTslFabricMaterial() {
  const material = new MeshStandardNodeMaterial({ metalness: 0, side: DoubleSide });
  const cell = uv().mul(WEAVE_REPEATS);
  const thread = cell.fract().mul(Math.PI).sin().max(0).pow(2);
  const warpOver = cell.x.floor().add(cell.y.floor()).mod(2);
  const weave = mix(thread.x, thread.y, warpOver);
  const footprint = cell.fwidth();
  const fade = footprint.x.max(footprint.y).smoothstep(0.25, 0.75);
  const filteredWeave = mix(weave, 0.5, fade);
  material.colorNode = materialColor.add(0.015).mul(filteredWeave.mul(0.68).add(0.56));
  material.roughnessNode = filteredWeave.mul(-0.33).add(0.93);
  return material;
}

async function createTslRenderer(defaults) {
  const renderer = new WebGPURenderer(defaults);
  await renderer.init();
  return renderer;
}

function FloorShadow() {
  const material = useMemo(() => {
    const shadow = new MeshBasicNodeMaterial({
      color: 0x000000, transparent: true, depthWrite: false, toneMapped: false,
    });
    const distance = uv().sub(0.5).length().mul(2);
    shadow.opacityNode = distance.smoothstep(0.08, 1).oneMinus().mul(0.65);
    return shadow;
  }, []);
  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh material={material} position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.5, 3.5]} />
    </mesh>
  );
}

function FrameSampler({ onSample }) {
  const sample = useRef({ frames: 0, seconds: 0 });
  useFrame((_, delta) => {
    sample.current.frames += 1;
    sample.current.seconds += delta;
    if (sample.current.seconds >= 0.5) {
      onSample(sample.current.frames / sample.current.seconds);
      sample.current = { frames: 0, seconds: 0 };
    }
  });
  return null;
}

class TslViewerBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    if (this.state.failed) {
      return <p className="viewer-status" role="status">No se pudo cargar el visor con Tejido TSL.</p>;
    }
    return this.props.children;
  }
}

export default function TslChairViewer({ onBackend, onFailure, onSample, ...props }) {
  function reportBackend({ gl }) {
    if (gl.backend.isWebGPUBackend) onBackend('WebGPU');
    if (gl.backend.isWebGLBackend) onBackend('WebGL 2');
  }

  return (
    <TslViewerBoundary onFailure={onFailure}>
      <ChairViewer
        {...props}
        renderer={createTslRenderer}
        onCreated={reportBackend}
        createTslMaterial={createTslFabricMaterial}
        shadow={<FloorShadow />}
        frameSampler={<FrameSampler onSample={onSample} />}
      />
    </TslViewerBoundary>
  );
}
