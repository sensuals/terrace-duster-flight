// Flight model: throttle, bank, pitch, fuel, tank and damage.

import { PLANE, SORTIE, VALLEY } from './config.js';

export function createPlane() {
  return {
    x: 0, z: 40, alt: 34, speed: PLANE.cruise, bank: 0, pitch: 0,
    heading: 90, throttle: 0.55, tank: 100, fuel: 100, hull: 100,
    spraying: false, lap: 1,
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function stepFlight(plane, input, dt) {
  if (input.throttleUp) plane.throttle = clamp(plane.throttle + dt * 0.5, 0, 1);
  if (input.throttleDown) plane.throttle = clamp(plane.throttle - dt * 0.5, 0, 1);
  const targetSpeed = PLANE.minSpeed + plane.throttle * (PLANE.maxSpeed - PLANE.minSpeed);
  plane.speed += (targetSpeed - plane.speed) * Math.min(1, dt * 0.8);

  const bankTarget = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.mouseBank;
  plane.bank += (clamp(bankTarget, -1, 1) - plane.bank) * Math.min(1, dt * 3.2);
  const pitchTarget = (input.up ? 1 : 0) - (input.down ? 1 : 0) + input.mousePitch;
  plane.pitch += (clamp(pitchTarget, -1, 1) - plane.pitch) * Math.min(1, dt * 3.0);

  // Slow flight sinks; fast flight climbs on the same stick.
  const lift = (plane.speed - 74) * 0.045;
  plane.alt = clamp(plane.alt + (plane.pitch * 17 + lift) * dt, PLANE.minAlt, PLANE.maxAlt);
  plane.x = clamp(plane.x + plane.bank * plane.speed * 0.34 * dt, -VALLEY.halfWidth, VALLEY.halfWidth);
  plane.heading = 90 + plane.bank * 38;
  plane.z += plane.speed * 0.92 * dt;
  if (plane.z > VALLEY.length) { plane.z -= VALLEY.length; plane.lap += 1; }

  plane.fuel = Math.max(0, plane.fuel - (100 / SORTIE.fuelSeconds) * (0.7 + plane.throttle * 0.6) * dt);
  plane.spraying = Boolean(input.spray && plane.tank > 0);
  if (plane.spraying) plane.tank = Math.max(0, plane.tank - (100 / SORTIE.tankSeconds) * dt);
  return plane;
}

export function sprayLandingPoint(plane, wind) {
  return { x: plane.x + wind * plane.alt * 0.32, z: plane.z + plane.alt * 1.35 };
}
