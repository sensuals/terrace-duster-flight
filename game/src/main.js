// Terrace Duster: spray three marked terrace fields before tank and fuel
// run dry. Wind drifts the spray, wires and egrets punish careless lines,
// and the valley refill strip trades a low pass for a full tank.

import { createAudio } from './audio.js';
import { SORTIE } from './config.js';
import { createPlane, stepFlight } from './flight.js';
import { drawBanner, drawHud } from './hud.js';
import { createInput } from './input.js';
import { drawScene } from './render.js';
import { applyShot } from './shots.js';
import { applySpray, createWorld, currentField, overRefillStrip, stepWorld } from './world.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const shotName = new URLSearchParams(location.search).get('shot');

function freshState() {
  return {
    mode: shotName ? 'fly' : 'title',
    plane: createPlane(), world: createWorld(7),
    particles: [], message: '', messageUntil: 0, score: 0, elapsed: 0,
  };
}
let state = freshState();
if (shotName) applyShot(state, shotName);

function warn(text, seconds = 2.4) {
  state.message = text;
  state.messageUntil = state.elapsed + seconds;
  audio.chirp(740);
}

function step(dt) {
  const { plane, world } = state;
  state.elapsed += dt;
  stepWorld(world, dt);
  if (state.mode !== 'fly') return;
  const prevZ = plane.z;
  stepFlight(plane, input, dt);
  audio.update(plane);

  if (plane.spraying) {
    const gained = applySpray(world, plane, dt);
    state.score += gained * 10;
    for (let i = 0; i < 7; i += 1) {
      state.particles.push({
        x: -250 + Math.random() * 500, y: 52 + Math.random() * 14,
        r: 13 + Math.random() * 12, age: 0,
      });
    }
    const field = currentField(world);
    if (!field) { state.mode = 'win'; audio.chirp(1180); }
  }
  state.particles = state.particles
    .map((p) => ({ ...p, y: p.y + dt * 175, r: p.r + dt * 66, age: p.age + dt }))
    .filter((p) => p.age < 0.95);

  if (overRefillStrip(world, plane) && plane.tank < 100) {
    plane.tank = Math.min(100, plane.tank + SORTIE.refillRate * dt);
    plane.fuel = Math.min(100, plane.fuel + 9 * dt);
    if (!state.refilling) { warn('LOW PASS — TANK REFILLING', 1.6); state.refilling = true; }
  } else state.refilling = false;

  for (const wire of world.wires) {
    const crossed = prevZ < wire.z && plane.z >= wire.z;
    if (crossed && Math.abs(plane.alt - wire.height) < 7) {
      plane.hull -= 34;
      warn('WIRE STRIKE — HULL DAMAGED');
    } else if (!wire.warned && wire.z - plane.z > 0 && wire.z - plane.z < 240 && Math.abs(plane.alt - wire.height) < 10) {
      wire.warned = true;
      warn('CLIMB OR DUCK — POWER LINES AHEAD');
    }
    if (plane.z < wire.z - 400) wire.warned = false;
  }
  for (const bird of world.egrets) {
    if (Math.abs(bird.z - plane.z) < 9 && Math.abs(bird.x - plane.x) < 11 && Math.abs(bird.alt - plane.alt) < 7) {
      plane.hull -= 16;
      bird.z += 260;
      warn('EGRET STRIKE — HULL DAMAGED');
    }
  }
  if (plane.alt <= 7 && plane.speed > 96 && !overRefillStrip(world, plane)) {
    plane.hull -= 22 * dt;
    warn('TOO LOW — CLIMB', 0.8);
  }
  if (plane.tank <= 0 && currentField(world)) warn('TANK EMPTY — REFILL STRIP, FLY LOW', 1.2);
  if (plane.hull <= 0) state.mode = 'lose-hull';
  if (plane.fuel <= 0) state.mode = 'lose-fuel';
  if (state.message && state.elapsed > state.messageUntil) state.message = '';
}

function draw() {
  drawScene(ctx, state);
  drawHud(ctx, state);
  if (state.mode === 'title') {
    drawBanner(ctx, 'TERRACE DUSTER', [
      'Spray 3 marked terrace fields to 85% before tank and fuel run dry.',
      'Wind drifts the spray. Wires and egrets punish a careless line.',
      'Low pass over the refill strip to fill the tank.',
      'Press any key to fly — hold Space to spray.',
    ]);
  } else if (state.mode === 'win') {
    drawBanner(ctx, 'ALL FIELDS SPRAYED', [
      `Coverage ${state.world.fields.map((f) => `${Math.round(f.coverage)}%`).join(' · ')}`,
      `Fuel left ${Math.round(state.plane.fuel)}% · Hull ${Math.round(state.plane.hull)}% · Score ${Math.round(state.score)}`,
      'The terraces are safe for another season. Press R to fly again.',
    ], '#7ee2a0');
  } else if (state.mode === 'lose-hull' || state.mode === 'lose-fuel') {
    drawBanner(ctx, state.mode === 'lose-hull' ? 'DOWN IN THE PADDIES' : 'OUT OF FUEL', [
      state.mode === 'lose-hull' ? 'Wires, egrets and low flying took their toll.' : 'The valley is long and the tank was not.',
      `Fields done ${state.world.fields.filter((f) => f.done).length} of 3 · Score ${Math.round(state.score)}`,
      'Press R to fly the sortie again.',
    ], '#ff7a6b');
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (input.restart) { state = freshState(); state.mode = 'fly'; input.restart = false; }
  if (state.mode === 'title' && input.anyKey) { state.mode = 'fly'; audio.start(); }
  if (!shotName && !input.pause) step(dt);
  draw();
  requestAnimationFrame(frame);
}
draw();
requestAnimationFrame(frame);
