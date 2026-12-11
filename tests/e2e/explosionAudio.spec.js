import { expect, test } from '@playwright/test';

test('Vista Explosionada reproduce un estallido posicional desde el modelo', async ({ page }) => {
  await page.addInitScript(() => {
    const probe = { shots: [], panner: null, listener: null };
    window.explosionAudioProbe = probe;
    const createPanner = AudioContext.prototype.createPanner;
    AudioContext.prototype.createPanner = function () {
      probe.panner = createPanner.call(this);
      probe.listener = this.listener;
      return probe.panner;
    };
    const createBufferSource = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function () {
      const node = createBufferSource.call(this);
      const start = node.start.bind(node);
      node.start = (...args) => {
        start(...args);
        probe.shots.push({
          state: this.state,
          duration: node.buffer.duration,
          audibleSamples: node.buffer.getChannelData(0).some((sample) => Math.abs(sample) > 0.05),
          panning: probe.panner.panningModel,
        });
      };
      return node;
    };
  });

  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Asiento Premium', exact: true })).toBeVisible({ timeout: 20000 });
  const open = page.getByRole('button', { name: 'Vista Explosionada', exact: true });
  const close = page.getByRole('button', { name: 'Vista Normal', exact: true });
  const shots = () => page.evaluate(() => window.explosionAudioProbe.shots);
  const soundSide = () => page.evaluate(() => {
    const { panner, listener } = window.explosionAudioProbe;
    const deltaX = panner.positionX.value - listener.positionX.value;
    const deltaY = panner.positionY.value - listener.positionY.value;
    const deltaZ = panner.positionZ.value - listener.positionZ.value;
    const rightX = listener.forwardY.value * listener.upZ.value - listener.forwardZ.value * listener.upY.value;
    const rightY = listener.forwardZ.value * listener.upX.value - listener.forwardX.value * listener.upZ.value;
    const rightZ = listener.forwardX.value * listener.upY.value - listener.forwardY.value * listener.upX.value;
    return deltaX * rightX + deltaY * rightY + deltaZ * rightZ;
  });

  expect(await shots()).toHaveLength(0);
  await open.press('Enter');
  await expect.poll(shots).toHaveLength(1);
  expect((await shots())[0]).toEqual({
    state: 'running',
    duration: expect.closeTo(0.32, 2),
    audibleSamples: true,
    panning: 'HRTF',
  });
  await expect.poll(async () => Math.abs(await soundSide())).toBeGreaterThan(0.12);
  const firstSide = Math.sign(await soundSide());

  await close.click();
  await expect(open).toBeVisible();
  expect(await shots()).toHaveLength(1);

  const viewer = page.getByRole('region', { name: /Visor 3D/ });
  await viewer.focus();
  for (let turn = 0; turn < 18; turn += 1) await page.keyboard.press('ArrowRight');
  await open.click();
  await expect.poll(shots).toHaveLength(2);
  await expect.poll(async () => (await soundSide()) * firstSide).toBeLessThan(-0.12);
});
