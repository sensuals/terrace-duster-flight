// The valley: terraced paddies, a river, wire lines, egrets, refill strip.

import { FIELD_PLAN, REFILL_STRIP, VALLEY, WIRE_LINES } from './config.js';

function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createWorld(seed = 7) {
  const rand = seededRandom(seed);
  const egrets = [];
  for (let i = 0; i < 26; i += 1) {
    egrets.push({
      x: -90 + rand() * 180, z: 200 + rand() * 2200,
      alt: 20 + rand() * 34, phase: rand() * Math.PI * 2, drift: 2 + rand() * 4,
    });
  }
  const palms = [];
  for (let i = 0; i < 90; i += 1) {
    palms.push({ x: (rand() < 0.5 ? -1 : 1) * (96 + rand() * 26), z: rand() * VALLEY.length, tall: 14 + rand() * 12 });
  }
  return {
    fields: FIELD_PLAN.map((f) => ({ ...f, coverage: 0, done: false })),
    strip: { ...REFILL_STRIP },
    wires: WIRE_LINES.map((w) => ({ ...w, warned: false })),
    egrets, palms, time: 0,
  };
}

export function currentField(world) {
  return world.fields.find((f) => !f.done) || null;
}

export function fieldAt(world, x, z) {
  return world.fields.find((f) => x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) || null;
}

// Spray lands downwind of the aircraft; low and slow lays it on thickest.
export function applySpray(world, plane, dt) {
  const field = currentField(world);
  if (!field || plane.tank <= 0) return 0;
  const wind = field.wind;
  const landX = plane.x + wind * plane.alt * 0.32;
  const landZ = plane.z + plane.alt * 1.35;
  const hit = fieldAt(world, landX, landZ);
  if (!hit || hit !== field) return 0;
  const heightFactor = plane.alt < 16 ? 0.45 : plane.alt > 38 ? 0.3 : 1;
  const speedFactor = plane.speed > 115 ? 0.55 : 1;
  const gained = 7.5 * heightFactor * speedFactor * dt;
  field.coverage = Math.min(100, field.coverage + gained);
  if (field.coverage >= 85) field.done = true;
  return gained;
}

export function overRefillStrip(world, plane) {
  const s = world.strip;
  return plane.x >= s.x0 && plane.x <= s.x1 && plane.z >= s.z0 && plane.z <= s.z1 && plane.alt <= 15;
}

export function stepWorld(world, dt) {
  world.time += dt;
  for (const bird of world.egrets) {
    bird.x += Math.sin(world.time * 0.7 + bird.phase) * bird.drift * dt;
    bird.alt += Math.cos(world.time * 1.3 + bird.phase) * 1.6 * dt;
  }
}
