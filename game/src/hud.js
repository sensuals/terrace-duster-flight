// Lit instruments: altitude, speed, heading, tank, fuel, field checklist.

import { PALETTE, VIEW } from './config.js';
import { currentField } from './world.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,38,36,0.82)';
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
}

function gauge(ctx, x, y, label, value, unit, frac, color) {
  ctx.fillStyle = '#cfe8dd';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(`${Math.round(value)}`, x, y + 32);
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8dd';
  ctx.fillText(unit, x + 58, y + 32);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x, y + 40, 104, 7);
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 40, 104 * Math.max(0, Math.min(1, frac)), 7);
}

function bar(ctx, x, y, w, label, pct, color) {
  ctx.fillStyle = '#cfe8dd';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${label} ${Math.round(pct)}%`, x, y);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x, y + 7, w, 10);
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 7, w * Math.max(0, Math.min(100, pct)) / 100, 10);
}

export function drawHud(ctx, state) {
  const { plane, world } = state;
  const field = currentField(world);
  // Top-left: mission checklist.
  panel(ctx, 22, 20, 330, 150);
  ctx.fillStyle = '#ffd34d';
  ctx.font = '800 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TERRACE DUSTER', 40, 50);
  ctx.font = '700 15px system-ui, sans-serif';
  world.fields.forEach((f, i) => {
    ctx.fillStyle = f.done ? '#7ee2a0' : field === f ? '#ffffff' : '#9fc4b8';
    ctx.fillText(`${f.done ? '✓' : '▸'} ${f.name}  ${Math.round(f.coverage)}% / 85%`, 40, 80 + i * 26);
  });
  ctx.fillStyle = '#cfe8dd';
  ctx.font = '700 14px system-ui, sans-serif';
  const wind = field ? field.wind : 0;
  ctx.fillText(`WIND ${wind > 0 ? '→' : wind < 0 ? '←' : '·'} ${Math.abs(wind)} KT   LAP ${plane.lap}`, 40, 162);

  // Top-right: flight instruments.
  panel(ctx, VIEW.width - 372, 20, 350, 150);
  gauge(ctx, VIEW.width - 350, 52, 'ALTITUDE', plane.alt * 12, 'FT', plane.alt / 96, '#7ec8e3');
  gauge(ctx, VIEW.width - 228, 52, 'SPEED', plane.speed, 'KT', plane.speed / 138, '#ffd34d');
  gauge(ctx, VIEW.width - 118, 52, 'HEADING', ((plane.heading % 360) + 360) % 360, '°', plane.heading / 360, '#7ee2a0');
  bar(ctx, VIEW.width - 350, 128, 150, 'SPRAY TANK', plane.tank, plane.tank < 18 ? '#ff7a6b' : '#a8d8c8');
  bar(ctx, VIEW.width - 182, 128, 140, 'FUEL', plane.fuel, plane.fuel < 20 ? '#ff7a6b' : '#ffb703');

  // Bottom centre: what to do next, big enough to read at a glance.
  if (state.mode === 'fly' && field) {
    const dz = Math.max(0, Math.round(field.z0 - plane.z));
    const inside = plane.z >= field.z0 && plane.z <= field.z1;
    ctx.fillStyle = 'rgba(10,38,36,0.78)';
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 330, 646, 660, 52, 14); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(inside
      ? `SPRAY ${field.name} — ${Math.round(field.coverage)}% COVERED`
      : `${field.name} AHEAD ${dz} M — LINE UP ${field.x0 + field.x1 > 0 ? 'RIGHT' : 'LEFT'}`,
    VIEW.width / 2, 680);
  }
  drawMinimap(ctx, state);
  // Compass tape across the top centre.
  ctx.fillStyle = 'rgba(10,38,36,0.78)';
  ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 190, 18, 380, 40, 12); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const hdg = Math.round(((plane.heading % 360) + 360) % 360);
  ctx.fillText(`◂  ${String((hdg + 330) % 360).padStart(3, '0')}    ${String(hdg).padStart(3, '0')}°    ${String((hdg + 30) % 360).padStart(3, '0')}  ▸`, VIEW.width / 2, 45);
  if (state.message) {
    ctx.fillStyle = 'rgba(179,38,30,0.92)';
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 300, 186, 600, 54, 14); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, VIEW.width / 2, 221);
  }
}

// Valley chart: fields, refill strip, wires and the duster, top-down.
function drawMinimap(ctx, state) {
  const { plane, world } = state;
  const x = 22; const y = 436; const w = 170; const h = 204;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd34d';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('VALLEY CHART', x + 12, y + 22);
  const mapX = (wx) => x + 14 + ((wx + 120) / 240) * (w - 28);
  const mapY = (wz) => y + h - 16 - (wz / 2600) * (h - 48);
  ctx.strokeStyle = 'rgba(168,216,200,0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(mapX(0), mapY(0)); ctx.lineTo(mapX(0), mapY(2600)); ctx.stroke();
  for (const f of world.fields) {
    ctx.fillStyle = f.done ? '#2e7d4f' : 'rgba(255,183,3,0.85)';
    ctx.fillRect(mapX(f.x0), mapY(f.z1), mapX(f.x1) - mapX(f.x0), mapY(f.z0) - mapY(f.z1));
  }
  ctx.fillStyle = '#e6d7ae';
  ctx.fillRect(mapX(world.strip.x0), mapY(world.strip.z1), mapX(world.strip.x1) - mapX(world.strip.x0), 5);
  ctx.strokeStyle = '#ff7a6b';
  ctx.lineWidth = 1.6;
  for (const wire of world.wires) {
    ctx.beginPath(); ctx.moveTo(mapX(-110), mapY(wire.z)); ctx.lineTo(mapX(110), mapY(wire.z)); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(mapX(plane.x), mapY(plane.z) - 8);
  ctx.lineTo(mapX(plane.x) - 6, mapY(plane.z) + 6);
  ctx.lineTo(mapX(plane.x) + 6, mapY(plane.z) + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#cfe8dd';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText(`HULL ${Math.round(plane.hull)}% · SCORE ${Math.round(state.score)}`, x + 12, y + h - 8);
}

export function drawBanner(ctx, title, lines, accent = PALETTE.target) {
  ctx.fillStyle = 'rgba(8,32,30,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, VIEW.width / 2 - 390, 196, 780, 300);
  ctx.fillStyle = accent;
  ctx.font = '800 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 278);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 24px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 332 + i * 38));
}
