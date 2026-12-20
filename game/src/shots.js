// Deterministic screenshot scenes: ?shot=cover|wires|refill|win
// Each sets the same state the live game reaches, then holds one frame.

export function applyShot(state, name) {
  const { plane, world } = state;
  state.mode = 'fly';
  state.message = '';
  if (name === 'cover') {
    Object.assign(plane, { x: 46, z: 470, alt: 27, speed: 88, bank: -0.18, pitch: 0.05, heading: 83, tank: 72, fuel: 84, spraying: true });
    world.fields[0].coverage = 57; state.score = 1240;
    seedMist(state);
  } else if (name === 'wires') {
    Object.assign(plane, { x: -34, z: 640, alt: 44, speed: 104, bank: 0.3, pitch: 0.34, heading: 101, tank: 48, fuel: 66, spraying: false });
    world.fields[0].coverage = 91; world.fields[0].done = true;
    world.fields[1].coverage = 23;
    state.message = 'CLIMB — POWER LINES AHEAD';
  } else if (name === 'refill') {
    Object.assign(plane, { x: 2, z: 2340, alt: 13, speed: 68, bank: 0.04, pitch: -0.12, heading: 92, tank: 9, fuel: 31, spraying: false });
    world.fields[0].coverage = 92; world.fields[0].done = true;
    world.fields[1].coverage = 88; world.fields[1].done = true;
    world.fields[2].coverage = 64;
    state.message = 'LOW PASS — TANK REFILLING';
  } else if (name === 'win') {
    Object.assign(plane, { x: 0, z: 1200, alt: 52, speed: 96, bank: -0.22, pitch: 0.18, heading: 82, tank: 38, fuel: 44, spraying: true });
    world.fields.forEach((f, i) => { f.coverage = [94, 90, 89][i]; f.done = true; });
    state.mode = 'win'; state.score = 2840;
    seedMist(state);
  }
  return state;
}

function seedMist(state) {
  state.particles = [];
  for (let i = 0; i < 150; i += 1) {
    const t = i / 150;
    state.particles.push({
      x: -250 + (i % 18) * 29 + Math.sin(i * 2.7) * 9,
      y: 54 + t * 104 + Math.cos(i * 1.9) * 6,
      r: 22 + t * 66, age: t * 0.8,
    });
  }
}
