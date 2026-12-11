import assert from 'node:assert/strict';
import test from 'node:test';
import { createPartSpring, settlePartSpring, stepPartSpring } from '../../src/components/explosionPhysics.js';

test('las piezas ligeras salen antes y ambas se estabilizan tras un rebote', () => {
  const wheel = createPartSpring(0.7);
  const seat = createPartSpring(1.5);
  stepPartSpring(wheel, 1, 1 / 12);
  stepPartSpring(seat, 1, 1 / 12);
  assert.ok(wheel.position > seat.position);
  assert.ok(wheel.velocity > 0 && seat.velocity > 0);

  let peak = wheel.position;
  for (let frame = 0; frame < 120; frame += 1) {
    stepPartSpring(wheel, 1, 1 / 60);
    stepPartSpring(seat, 1, 1 / 60);
    peak = Math.max(peak, wheel.position);
  }
  assert.ok(peak > 1 && peak < 1.12);
  for (const spring of [wheel, seat]) {
    assert.equal(spring.position, 1);
    assert.equal(spring.velocity, 0);
  }
});

test('la trayectoria del resorte conserva su evolución al variar los FPS', () => {
  const slow = createPartSpring(1);
  const fast = createPartSpring(1);
  for (let frame = 0; frame < 9; frame += 1) stepPartSpring(slow, 1, 1 / 30);
  for (let frame = 0; frame < 36; frame += 1) stepPartSpring(fast, 1, 1 / 120);
  assert.ok(Math.abs(slow.position - fast.position) < 1e-10);
  assert.ok(Math.abs(slow.velocity - fast.velocity) < 1e-10);
});

test('cambiar de vista en movimiento conserva el impulso y la pieza termina encajada', () => {
  const spring = createPartSpring(1);
  stepPartSpring(spring, 1, 0.08);
  const { position, velocity } = spring;
  stepPartSpring(spring, 0, 0);
  assert.ok(Math.abs(spring.position - position) < 1e-10);
  assert.ok(Math.abs(spring.velocity - velocity) < 1e-10);

  stepPartSpring(spring, 0, 1 / 60);
  const beforeReopening = spring.velocity;
  stepPartSpring(spring, 1, 0);
  assert.ok(Math.abs(spring.velocity - beforeReopening) < 1e-10);
  for (let frame = 0; frame < 120; frame += 1) {
    stepPartSpring(spring, 0, 1 / 30);
    assert.ok(spring.position >= 0);
  }
  assert.equal(spring.position, 0);
  assert.equal(spring.velocity, 0);
});

test('una silla que ya estaba explosionada inicia en reposo y puede rearmarse', () => {
  const spring = createPartSpring(1.5);
  settlePartSpring(spring, 1);
  stepPartSpring(spring, 1, 1 / 60);
  assert.equal(spring.position, 1);
  assert.equal(spring.velocity, 0);
  stepPartSpring(spring, 0, 1 / 60);
  assert.ok(spring.position < 1);
  assert.ok(spring.velocity < 0);
});
