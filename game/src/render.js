// Chase-view renderer: sky, hills, terraced paddies, wires, the duster.

import { PALETTE, VALLEY, VIEW } from './config.js';
import { currentField } from './world.js';

const FOCAL = 560;

// Project a valley point (x across, z along, alt up) to the screen.
export function project(plane, x, z, alt = 0) {
  let dz = z - plane.z;
  if (dz < -VALLEY.length / 2) dz += VALLEY.length;
  if (dz > VALLEY.length / 2) dz -= VALLEY.length;
  const depth = dz + 70;
  if (depth < 18) return null;
  const scale = FOCAL / depth;
  return {
    x: VIEW.width / 2 + (x - plane.x) * scale - plane.bank * 26,
    y: VIEW.horizon + (plane.alt + 16 - alt) * scale * 0.62 + plane.pitch * 18,
    scale, dz,
  };
}

function quad(ctx, pts, fill) {
  if (pts.some((p) => !p)) return;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fill();
}

function drawSky(ctx, world) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath(); ctx.arc(640, 78, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 7; i += 1) {
    const cx = ((i * 211 + world.time * 6) % 1420) - 70;
    const cy = 52 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 5, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Layered hills closing the valley.
  for (const [base, amp, color] of [[VIEW.horizon + 6, 92, PALETTE.hillFar], [VIEW.horizon + 34, 58, PALETTE.hillNear]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, base);
    for (let x = 0; x <= VIEW.width; x += 64) {
      ctx.lineTo(x, base - amp * (0.45 + 0.55 * Math.abs(Math.sin(x * 0.004 + amp))));
    }
    ctx.lineTo(VIEW.width, base + 46);
    ctx.lineTo(0, base + 46);
    ctx.fill();
  }
}

function drawTerraces(ctx, plane, world) {
  const field = currentField(world);
  const step = 46;
  const startZ = Math.floor(plane.z / step) * step;
  for (let i = 26; i >= -3; i -= 1) {
    const z0 = startZ + i * step;
    const z1 = z0 + step;
    const band = Math.floor(z0 / step);
    // River down the middle, paddies stepping up both banks.
    quad(ctx, [project(plane, -14, z0), project(plane, 14, z0), project(plane, 14, z1), project(plane, -14, z1)], PALETTE.water);
    for (const side of [-1, 1]) {
      for (let tier = 0; tier < 4; tier += 1) {
        const xa = side * (14 + tier * 28);
        const xb = side * (42 + tier * 28);
        const shade = (band + tier) % 2 === 0 ? PALETTE.paddyA : PALETTE.paddyB;
        quad(ctx, [
          project(plane, xa, z0, tier * 2.2), project(plane, xb, z0, tier * 2.2),
          project(plane, xb, z1, tier * 2.2), project(plane, xa, z1, tier * 2.2),
        ], shade);
      }
    }
    // Village houses with tin roofs along both banks.
    if (band % 3 === 0) {
      for (const hx of [-88, 84]) {
        const hb = project(plane, hx + ((band * 37) % 17) - 8, z0 + 18, 3);
        if (hb && hb.dz > 0 && hb.dz < 760) {
          const hw = Math.min(46, Math.max(4, 22 * hb.scale)); const hh = Math.min(26, Math.max(3, 13 * hb.scale));
          ctx.fillStyle = '#f2e3c2'; ctx.fillRect(hb.x - hw / 2, hb.y - hh, hw, hh);
          ctx.fillStyle = '#b3543e';
          ctx.beginPath(); ctx.moveTo(hb.x - hw * 0.62, hb.y - hh); ctx.lineTo(hb.x, hb.y - hh * 1.75); ctx.lineTo(hb.x + hw * 0.62, hb.y - hh); ctx.closePath(); ctx.fill();
        }
      }
    }
    // Pale bund lines across the steps.
    const a = project(plane, -126, z0, 6); const b = project(plane, 126, z0, 6);
    if (a && b) {
      ctx.strokeStyle = 'rgba(217,201,138,0.55)';
      ctx.lineWidth = Math.max(1, a.scale * 0.5);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  // Marked fields: amber frame, mist-white coverage wash, name flag.
  for (const f of world.fields) {
    const corners = [project(plane, f.x0, f.z0, 1), project(plane, f.x1, f.z0, 1),
      project(plane, f.x1, f.z1, 1), project(plane, f.x0, f.z1, 1)];
    if (corners.some((p) => !p)) continue;
    const active = field === f;
    quad(ctx, corners, f.done ? 'rgba(255,255,255,0.34)' : `rgba(255,255,255,${0.05 + f.coverage * 0.0032})`);
    ctx.strokeStyle = f.done ? '#2e7d4f' : active ? PALETTE.target : 'rgba(255,183,3,0.45)';
    ctx.lineWidth = active ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    for (const p of corners.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.closePath(); ctx.stroke();
    const flag = project(plane, (f.x0 + f.x1) / 2, f.z0 + 26, 10);
    if (flag && active && flag.dz > 60 && flag.dz < 560) {
      ctx.fillStyle = f.done ? '#2e7d4f' : '#8a5a00';
      ctx.font = `700 ${Math.max(13, Math.min(30, flag.scale * 9))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(f.done ? `${f.name} ✓ ${Math.round(f.coverage)}%` : `${f.name} ${Math.round(f.coverage)}%`, flag.x, flag.y);
    }
  }
  // Segmented wash so the marked field reads even while flying over it.
  for (const f of world.fields) {
    const active = field === f;
    for (let z = Math.max(f.z0, Math.floor(plane.z / 46) * 46); z < f.z1; z += 46) {
      const z2 = Math.min(z + 46, f.z1);
      quad(ctx, [project(plane, f.x0, z, 1.2), project(plane, f.x1, z, 1.2),
        project(plane, f.x1, z2, 1.2), project(plane, f.x0, z2, 1.2)],
        f.done ? 'rgba(255,255,255,0.30)' : `rgba(255,214,64,${active ? 0.13 : 0.07})`);
    }
  }
  // Refill strip: pale dirt with drums and a windsock.
  const s = world.strip;
  quad(ctx, [project(plane, s.x0, s.z0, 0.5), project(plane, s.x1, s.z0, 0.5),
    project(plane, s.x1, s.z1, 0.5), project(plane, s.x0, s.z1, 0.5)], '#e6d7ae');
  const label = project(plane, 0, s.z0 + 40, 8);
  if (label && label.dz > 0 && label.dz < 900) {
    ctx.fillStyle = '#6b5320';
    ctx.font = `700 ${Math.max(13, Math.min(28, label.scale * 8))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('REFILL STRIP · FLY LOW', label.x, label.y);
  }
}

function drawWiresAndPalms(ctx, plane, world) {
  for (const palm of world.palms) {
    const base = project(plane, palm.x, palm.z, 0);
    const top = project(plane, palm.x, palm.z, palm.tall);
    if (!base || !top || base.dz < 0 || base.dz > 700) continue;
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = Math.max(1, base.scale * 0.8);
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
    ctx.strokeStyle = '#2f6b3c';
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI - 0.2;
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.quadraticCurveTo(top.x + Math.cos(a) * 13 * top.scale, top.y - 7 * top.scale,
        top.x + Math.cos(a) * 20 * top.scale, top.y + 6 * top.scale);
      ctx.stroke();
    }
  }
  for (const wire of world.wires) {
    const leftTop = project(plane, -118, wire.z, wire.height);
    const rightTop = project(plane, 118, wire.z, wire.height);
    const leftBase = project(plane, -118, wire.z, 0);
    const rightBase = project(plane, 118, wire.z, 0);
    if (!leftTop || !rightTop || leftTop.dz < -30 || leftTop.dz > 1100) continue;
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = Math.max(1.4, leftTop.scale * 1.1);
    for (const [base, top] of [[leftBase, leftTop], [rightBase, rightTop]]) {
      if (base) { ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke(); }
    }
    for (const sag of [0, 2.4, 4.8]) {
      ctx.beginPath();
      ctx.moveTo(leftTop.x, leftTop.y + sag * leftTop.scale);
      ctx.quadraticCurveTo(VIEW.width / 2, Math.max(leftTop.y, rightTop.y) + 26 * leftTop.scale + sag * leftTop.scale,
        rightTop.x, rightTop.y + sag * rightTop.scale);
      ctx.stroke();
    }
    if (leftTop.dz > 0 && leftTop.dz < 460) {
      ctx.fillStyle = '#b3261e';
      ctx.font = `800 ${Math.max(14, Math.min(30, leftTop.scale * 9))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('⚠ POWER LINES', VIEW.width / 2, Math.min(leftTop.y, rightTop.y) - 14);
    }
  }
  for (const bird of world.egrets) {
    const p = project(plane, bird.x, bird.z, bird.alt);
    if (!p || p.dz < 0 || p.dz > 650) continue;
    const es = Math.min(p.scale, 0.55); const flap = Math.sin(world.time * 9 + bird.phase) * 7 * es;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, es * 2.2);
    ctx.beginPath();
    ctx.moveTo(p.x - 15 * es, p.y + flap);
    ctx.quadraticCurveTo(p.x, p.y - 5 * es, p.x + 15 * es, p.y + flap);
    ctx.stroke();
  }
}

export function drawPlane(ctx, plane, particles) {
  const cx = VIEW.width / 2;
  const cy = 520 - plane.pitch * 26;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(plane.bank * 0.42);
  // Spray boom mist behind the wing.
  if (plane.spraying) {
    ctx.fillStyle = PALETTE.spray;
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, 0.46 - p.age * 0.42);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Tail, fuselage, hopper, canopy, wing: a working duster from behind.
  ctx.fillStyle = PALETTE.planeTrim;
  ctx.beginPath(); ctx.moveTo(-58, 34); ctx.lineTo(58, 34); ctx.lineTo(34, 52); ctx.lineTo(-34, 52); ctx.closePath(); ctx.fill();
  ctx.fillRect(-7, -6, 14, 52);
  const body = ctx.createLinearGradient(0, -70, 0, 60);
  body.addColorStop(0, '#ffd34d'); body.addColorStop(1, PALETTE.planeBody);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-34, 58); ctx.quadraticCurveTo(-42, -2, -24, -40);
  ctx.quadraticCurveTo(0, -54, 24, -40); ctx.quadraticCurveTo(42, -2, 34, 58);
  ctx.quadraticCurveTo(0, 72, -30, 58); ctx.fill();
  ctx.fillStyle = '#8fd0dd';
  ctx.beginPath(); ctx.ellipse(0, -26, 22, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-7, -31, 6, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.planeTrim;
  ctx.fillRect(-22, 6, 44, 17);
  ctx.fillStyle = '#fff';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPRAY', 0, 19);
  // Main wing with rounded tips and navigation lights.
  const wing = ctx.createLinearGradient(-300, 0, 300, 0);
  wing.addColorStop(0, '#e09a00'); wing.addColorStop(0.5, '#ffc61a'); wing.addColorStop(1, '#e09a00');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-302, 26); ctx.quadraticCurveTo(-308, 4, -272, 2);
  ctx.lineTo(272, 2); ctx.quadraticCurveTo(308, 4, 302, 26);
  ctx.quadraticCurveTo(150, 40, 0, 38); ctx.quadraticCurveTo(-150, 40, -302, 26);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,102,107,0.85)';
  ctx.fillRect(-238, 8, 26, 26); ctx.fillRect(212, 8, 26, 26);
  ctx.fillStyle = '#d93025'; ctx.beginPath(); ctx.arc(-296, 16, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e9e57'; ctx.beginPath(); ctx.arc(296, 16, 7, 0, Math.PI * 2); ctx.fill();
  // Spray boom and nozzles under the trailing edge.
  ctx.strokeStyle = '#37505a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-262, 44); ctx.lineTo(262, 44); ctx.stroke();
  ctx.fillStyle = '#37505a';
  for (let x = -240; x <= 240; x += 40) ctx.fillRect(x - 2, 44, 4, 9);
  // Fixed gear and fat tundra tyres.
  ctx.strokeStyle = '#37505a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-34, 52); ctx.lineTo(-58, 92); ctx.moveTo(34, 52); ctx.lineTo(58, 92); ctx.stroke();
  ctx.fillStyle = '#22282c';
  ctx.beginPath(); ctx.ellipse(-62, 100, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(62, 100, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, state) {
  drawSky(ctx, state.world);
  drawTerraces(ctx, state.plane, state.world);
  drawWiresAndPalms(ctx, state.plane, state.world);
  drawPlane(ctx, state.plane, state.particles);
}
