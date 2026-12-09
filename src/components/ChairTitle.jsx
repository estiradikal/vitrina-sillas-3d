import { Canvas, useThree } from '@react-three/fiber';
import { Component, useEffect, useMemo, useState } from 'react';
import { Vector3 } from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import helvetiker from '../assets/fonts/helvetiker_bold.typeface.json';

const font = new FontLoader().parse(helvetiker);
const titleCamera = { position: [0, 0, 8], zoom: 100 };
const titleRenderer = { antialias: true, powerPreference: 'low-power' };

class TitleCanvasBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function TitleMesh({ text, highContrast, onReady }) {
  const { width, height } = useThree((state) => state.viewport);
  const { geometry, dimensions } = useMemo(() => {
    const geometry = new TextGeometry(text, { font, size: 1, depth: 0.24, curveSegments: 4 });
    geometry.rotateY(-0.17).rotateX(0.10);
    geometry.computeBoundingBox();
    const { min } = geometry.boundingBox;
    const center = geometry.boundingBox.getCenter(new Vector3());
    const dimensions = geometry.boundingBox.getSize(new Vector3());
    geometry.translate(-min.x, -center.y, -center.z);
    return { geometry, dimensions };
  }, [text]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => { onReady(text); }, [onReady, text]);

  const scale = Math.max(0, Math.min((width - 0.04) / dimensions.x, (height - 0.06) / dimensions.y));
  return (
    <mesh geometry={geometry} position={[-width / 2 + 0.02, 0, 0]} scale={scale}>
      <meshBasicMaterial attach="material-0" color={highContrast ? '#ffff00' : '#f7fbff'} toneMapped={false} />
      <meshBasicMaterial attach="material-1" color={highContrast ? '#9a9a00' : '#4385ad'} toneMapped={false} />
    </mesh>
  );
}

export function ChairTitle({ text, highContrast }) {
  const [renderedTitle, setRenderedTitle] = useState(null);

  return (
    <div className="chair-title">
      <h1 className={renderedTitle === text ? 'title visually-hidden' : 'title'}>{text.replace('\n', ' ')}</h1>
      <div className="chair-title-canvas" aria-hidden="true">
        <TitleCanvasBoundary>
          <Canvas orthographic camera={titleCamera} gl={titleRenderer} dpr={[1, 1.5]} frameloop="demand">
            <TitleMesh text={text} highContrast={highContrast} onReady={setRenderedTitle} />
          </Canvas>
        </TitleCanvasBoundary>
      </div>
    </div>
  );
}
