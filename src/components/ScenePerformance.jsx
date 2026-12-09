import { Html } from '@react-three/drei';
import { PerfHeadless, usePerf } from 'r3f-perf';

export default function ScenePerformance() {
  const fps = usePerf((state) => state.log?.fps);
  const ready = Number.isFinite(fps) && fps > 0;

  return (
    <>
      <PerfHeadless logsPerSecond={2} />
      <Html fullscreen wrapperClass="scene-perf-layer" zIndexRange={[100, 100]}>
        <output className="scene-perf" aria-label="Fotogramas por segundo" aria-live="off" data-fps={ready ? fps : undefined}>
          {ready ? Math.round(fps) : '—'} FPS
        </output>
      </Html>
    </>
  );
}
