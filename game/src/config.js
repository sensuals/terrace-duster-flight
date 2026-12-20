// Terrace Duster tuning: one valley, three marked fields, one tank.

export const VIEW = { width: 1280, height: 720, horizon: 300 };
export const VALLEY = { length: 2600, halfWidth: 120 };
export const PLANE = {
  minSpeed: 52, maxSpeed: 138, cruise: 92,
  minAlt: 6, maxAlt: 96, sprayBand: [16, 38],
};
export const SORTIE = {
  coverageGoal: 85, tankSeconds: 46, fuelSeconds: 210,
  sprayRate: 7.5, refillRate: 34,
};

// Marked fields sit on alternating banks so every pass asks for a turn.
export const FIELD_PLAN = [
  { name: 'FIELD 1 · EAST STEPS', x0: 18, x1: 104, z0: 320, z1: 760, wind: 4 },
  { name: 'FIELD 2 · WEST STEPS', x0: -104, x1: -16, z0: 980, z1: 1430, wind: -7 },
  { name: 'FIELD 3 · HIGH STEPS', x0: -58, x1: 62, z0: 1660, z1: 2140, wind: 10 },
];
export const REFILL_STRIP = { x0: -16, x1: 16, z0: 2280, z1: 2520 };
export const WIRE_LINES = [
  { z: 860, height: 26 }, { z: 1540, height: 30 }, { z: 2200, height: 24 },
];
export const PALETTE = {
  skyTop: '#7ec8e3', skyLow: '#e8f3d8', sun: '#fff3b0',
  hillFar: '#5d8a68', hillNear: '#3e6b4a',
  paddyA: '#69b455', paddyB: '#8fce62', water: '#a8d8c8',
  bund: '#d9c98a', target: '#ffb703', spray: 'rgba(255,255,255,0.75)',
  planeBody: '#f4b41a', planeTrim: '#14666b', ink: '#123332',
};
