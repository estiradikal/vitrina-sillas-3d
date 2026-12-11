import { PerfHeadless, usePerf } from 'r3f-perf';

export default function ScenePerformance() {
  return <PerfHeadless logsPerSecond={2} />;
}

export function PerformanceReadout({ tslFps }) {
  const webglFps = usePerf((state) => state.log?.fps);
  const fps = tslFps === undefined ? webglFps : tslFps;
  const ready = Number.isFinite(fps) && fps > 0;

  return (
    <output className="scene-perf" aria-label="Fotogramas por segundo" aria-live="off" data-fps={ready ? fps : undefined}>
      {ready ? Math.round(fps) : '—'} FPS
    </output>
  );
}
