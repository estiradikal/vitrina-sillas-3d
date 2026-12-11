import { lazy, Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Center, ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { Chair } from './Chair';

const ScenePerformance = lazy(() => import('./ScenePerformance'));
const noShadowMap = { enabled: false };

export default function ChairViewer({
  variant, controlsRef, activePart, onSelectPart, playExplosion, view, measurePerformance,
  renderer, onCreated, createTslMaterial, shadow, frameSampler,
}) {
  const camera = useMemo(() => ({ position: view?.position ?? [0, 0, 5], fov: 45, near: 0.01 }), [view]);
  return (
    <Canvas
      gl={renderer}
      onCreated={onCreated}
      camera={camera}
      dpr={[1, 1.5]}
      shadows={noShadowMap}
      frameloop={measurePerformance ? 'always' : 'demand'}
    >
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1.5} />
      <Environment preset="city" />

      <Center key={variant}>
        <Chair
          variant={variant}
          controlsRef={controlsRef}
          activePart={activePart}
          onSelectPart={onSelectPart}
          playExplosion={playExplosion}
          createTslMaterial={createTslMaterial}
          rotation={variant === 'gamer' ? [0, Math.PI, 0] : [0, 0, 0]}
        />
      </Center>

      {shadow ?? <ContactShadows position={[0, -1.5, 0]} opacity={0.7} scale={10} blur={2} far={4} resolution={256} smooth={false} />}
      <OrbitControls ref={controlsRef} target={view?.target} makeDefault enablePan={false} minDistance={1.5} />
      {measurePerformance && (
        <Suspense fallback={null}>
          {frameSampler ?? <ScenePerformance />}
        </Suspense>
      )}
    </Canvas>
  );
}
