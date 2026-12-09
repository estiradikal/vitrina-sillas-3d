import { PerfHeadless, usePerf } from 'r3f-perf';

export default function ScenePerformance() {
  return <PerfHeadless logsPerSecond={2} />;
}

export function PerformanceReadout() {
  const fps = usePerf((state) => state.log?.fps);
  const ready = Number.isFinite(fps) && fps > 0;

  return (
    <output className="scene-perf" aria-label="Fotogramas por segundo" aria-live="off" data-fps={ready ? fps : undefined}>
      {ready ? Math.round(fps) : '—'} FPS
    </output>
  );
}
