// effects.js — the visual juice, all deterministic: every effect takes a
// time `t` in seconds, and the rain is seeded, so a screenshot staged at a
// fixed `t` renders the same pixels every time. Nothing here moves a
// hotspot or blocks input; every effect returns to its rest value.

// A small seeded PRNG (mulberry32) so the rain is stable for a given seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRain(seed, count, region) {
  const rnd = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < count; i++) {
    drops.push({
      x: region.x + rnd() * region.w,
      y: region.y + rnd() * region.h,
      len: 14 + rnd() * 22,
      speed: 260 + rnd() * 320,
      drift: -14 + rnd() * 8,
    });
  }
  return drops;
}

// Rain streaks over a region. Positions derive from `t`, so a fixed `t`
// draws the same streaks.
export function drawRain(ctx, drops, t, region, alpha = 0.35) {
  ctx.save();
  ctx.strokeStyle = `rgba(190, 220, 235, ${alpha})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of drops) {
    const span = region.h + d.len;
    const y = region.y + ((d.y - region.y + d.speed * t) % span);
    const x = d.x + d.drift * t * 0.2;
    ctx.moveTo(x, y);
    ctx.lineTo(x + d.drift * 0.12, y + d.len);
  }
  ctx.stroke();
  ctx.restore();
}

// Warm glow around the lamp head. `flicker` breathes with sin(t).
export function drawLampGlow(ctx, x, y, radius, t, strength = 1) {
  const flicker = 0.92 + 0.08 * Math.sin(t * 2.3) + 0.04 * Math.sin(t * 5.1);
  const r = radius * flicker * strength;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(255, 214, 130, 0.85)');
  g.addColorStop(0.35, 'rgba(242, 165, 65, 0.45)');
  g.addColorStop(1, 'rgba(242, 165, 65, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A sweeping beam from the lamp head toward the sea. `angle` is fixed for
// screenshots (a slow sin sweep live).
export function drawBeam(ctx, ox, oy, angle, length, halfWidth, alpha) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const px = -dy;
  const py = dx;
  const x1 = ox + dx * length + px * halfWidth;
  const y1 = oy + dy * length + py * halfWidth;
  const x2 = ox + dx * length - px * halfWidth;
  const y2 = oy + dy * length - py * halfWidth;
  const g = ctx.createLinearGradient(ox, oy, ox + dx * length, oy + dy * length);
  g.addColorStop(0, `rgba(255, 220, 140, ${alpha})`);
  g.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Soft amber outline around a hovered hotspot.
export function drawHoverGlow(ctx, rect) {
  ctx.save();
  ctx.strokeStyle = 'rgba(242, 165, 65, 0.95)';
  ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(242, 165, 65, 0.9)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(242, 165, 65, 0.07)';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The cabinet, open: a warm interior, the wick on its brass cup, and one
// door swung ajar. Drawn over the painted cabinet (rect in stage coords).
export function drawCabinetOpen(ctx, rect) {
  const { x, y, w, h } = rect;
  ctx.save();
  // Warm interior where the doors were.
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(120, 70, 25, 0.85)');
  g.addColorStop(0.5, 'rgba(242, 165, 65, 0.55)');
  g.addColorStop(1, 'rgba(60, 35, 15, 0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(x + 28, y + 55, w - 56, h - 110);
  // The wick: brass cup + white twisted wick.
  const wx = x + w / 2;
  const wy = y + 150;
  ctx.fillStyle = '#b08d3f';
  ctx.beginPath();
  ctx.ellipse(wx, wy + 34, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5ead6';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(wx, wy + 32);
  ctx.quadraticCurveTo(wx - 5, wy + 12, wx + 2, wy - 6);
  ctx.quadraticCurveTo(wx + 7, wy - 18, wx - 1, wy - 30);
  ctx.stroke();
  // One door swung ajar on the left hinge, dark wood with a brass edge.
  ctx.fillStyle = '#2a1c12';
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 55);
  ctx.lineTo(x + 78, y + 95);
  ctx.lineTo(x + 78, y + h - 75);
  ctx.lineTo(x + 28, y + h - 55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b08d3f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

// Window focus: darken the room edges, brighten the window, rain heavier.
export function drawWindowFocus(ctx, width, height, windowRect) {
  ctx.save();
  const g = ctx.createRadialGradient(
    windowRect.x + windowRect.w / 2, windowRect.y + windowRect.h / 2, 60,
    width / 2, height / 2, 780,
  );
  g.addColorStop(0, 'rgba(5, 10, 15, 0)');
  g.addColorStop(1, 'rgba(5, 10, 15, 0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(140, 190, 210, 0.10)';
  ctx.fillRect(windowRect.x, windowRect.y, windowRect.w, windowRect.h);
  ctx.restore();
}
