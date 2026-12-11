import { useEffect, useImperativeHandle, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { AudioListener, PositionalAudio } from 'three';

const BURST_DURATION = 0.32;

function createBurstBuffer(context) {
  const { sampleRate } = context;
  const buffer = context.createBuffer(1, Math.round(sampleRate * BURST_DURATION), sampleRate);
  const samples = buffer.getChannelData(0);
  const bassRate = 1 - Math.exp(-2 * Math.PI * 260 / sampleRate);
  const noiseRate = 1 - Math.exp(-2 * Math.PI * 1800 / sampleRate);
  let bass = 0;
  let filteredNoise = 0;

  for (let index = 0; index < samples.length; index += 1) {
    const time = index / sampleRate;
    const noise = Math.random() * 2 - 1;
    bass += (noise - bass) * bassRate;
    filteredNoise += (noise - filteredNoise) * noiseRate;

    const pressure = (bass * 2 + 0.4 * Math.sin(2 * Math.PI * (55 * time + 1.35 * (1 - Math.exp(-30 * time)))))
      * Math.exp(-17 * time);
    const snap = (filteredNoise - bass) * Math.exp(-38 * time);
    const envelope = Math.min(time / 0.004, 1, (BURST_DURATION - time) / 0.02);
    samples[index] = Math.tanh((pressure + snap) * envelope);
  }

  return buffer;
}

function createExplosionAudio(camera, emitter) {
  const listener = new AudioListener();
  const sound = new PositionalAudio(listener)
    .setBuffer(createBurstBuffer(listener.context))
    .setRefDistance(2)
    .setRolloffFactor(0.65)
    .setVolume(0.46);
  sound.position.copy(emitter.anchor);
  emitter.mesh.add(sound);
  camera.add(listener);
  return { listener, sound, request: 0 };
}

export function ExplosionAudio({ emitter, playRef }) {
  const camera = useThree((state) => state.camera);
  const audio = useRef(null);

  useImperativeHandle(playRef, () => async () => {
    try {
      audio.current ??= createExplosionAudio(camera, emitter);
      const clip = audio.current;
      const { listener, sound } = clip;
      const request = ++clip.request;

      // El botón habilita el audio antes de iniciar la reproducción.
      if (listener.context.state !== 'running') await listener.context.resume();
      if (audio.current !== clip || request !== clip.request) return;

      if (sound.isPlaying) sound.stop();
      if (sound.source) sound.disconnect();
      camera.updateMatrixWorld(true);
      emitter.mesh.updateWorldMatrix(true, false);
      sound.play(0.015);
      sound.updateMatrixWorld(true);
    } catch (error) {
      console.warn('No se pudo reproducir el sonido de la vista explosionada.', error);
    }
  }, [camera, emitter]);

  useEffect(() => () => {
    const clip = audio.current;
    audio.current = null;
    if (!clip) return;
    const { listener, sound } = clip;
    if (sound.isPlaying) sound.stop();
    sound.disconnect();
    sound.gain.disconnect();
    listener.gain.disconnect();
    sound.removeFromParent();
    listener.removeFromParent();
  }, [camera, emitter]);

  return null;
}
