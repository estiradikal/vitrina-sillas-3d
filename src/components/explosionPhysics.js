const STIFFNESS = 135;
const DAMPING_RATIO = 0.65;
const OPENING_IMPULSE = 2.8;
const POSITION_TOLERANCE = 0.001;
const SPEED_TOLERANCE = 0.015;

export function createPartSpring(mass) {
  const frequency = Math.sqrt(STIFFNESS / mass);
  return {
    mass,
    position: 0,
    velocity: 0,
    target: 0,
    decay: DAMPING_RATIO * frequency,
    frequency: frequency * Math.sqrt(1 - DAMPING_RATIO ** 2),
  };
}

export function settlePartSpring(spring, target) {
  spring.target = target;
  spring.position = target;
  spring.velocity = 0;
}

export function stepPartSpring(spring, target, seconds) {
  if (spring.target !== target) {
    spring.target = target;
    if (target === 1 && spring.position === 0 && spring.velocity === 0) {
      spring.velocity = OPENING_IMPULSE / spring.mass;
    }
  }

  const displacement = spring.position - target;
  if (displacement === 0 && spring.velocity === 0) return;

  // Solución del resorte amortiguado m·x″ + c·x′ + k·x = 0 respecto al objetivo.
  const { decay, frequency } = spring;
  const cosine = Math.cos(frequency * seconds);
  const sine = Math.sin(frequency * seconds);
  const attenuation = Math.exp(-decay * seconds);
  const coefficient = (spring.velocity + decay * displacement) / frequency;
  const offset = displacement * cosine + coefficient * sine;
  spring.position = target + attenuation * offset;
  spring.velocity = attenuation * (frequency * (coefficient * cosine - displacement * sine) - decay * offset);

  // El encaje de la pieza limita el movimiento hacia el interior de la silla.
  if (spring.position <= 0 && spring.velocity < 0) {
    spring.position = 0;
    spring.velocity = 0;
  }
  if (Math.abs(spring.position - target) < POSITION_TOLERANCE && Math.abs(spring.velocity) < SPEED_TOLERANCE) {
    settlePartSpring(spring, target);
  }
}
