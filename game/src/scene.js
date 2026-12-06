// scene.js — the painted scene on canvas: the room, Ansel, the hotspot
// glow, and every state change the eye can see (cabinet open, lamp lit,
// storm focus). Hotspots are logical rectangles over the painting; the
// three are spread across the frame so they never crowd each other.

import {
  drawBeam,
  drawCabinetOpen,
  drawHoverGlow,
  drawLampGlow,
  drawRain,
  drawWindowFocus,
  makeRain,
} from './effects.js';

export const HOTSPOTS = {
  lamp: { x: 640, y: 40, w: 300, h: 650, label: 'The great lamp' },
  cabinet: { x: 0, y: 140, w: 275, h: 575, label: 'Lamp cabinet' },
  window: { x: 290, y: 40, w: 315, h: 535, label: 'Storm window' },
};

const ANSEL = { x: 1000, y: 200, w: 164, h: 500 };
const LAMP_HEAD = { x: 790, y: 230 };
const WINDOW_RECT = HOTSPOTS.window;
const CABINET_RECT = HOTSPOTS.cabinet;

export function hitHotspot(px, py) {
  for (const id of ['lamp', 'cabinet', 'window']) {
    const r = HOTSPOTS[id];
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return id;
  }
  return null;
}

export function createScene(canvas, assets, hooks) {
  const ctx = canvas.getContext('2d');
  const rain = makeRain(7, 90, WINDOW_RECT);

  function draw(state, t) {
    ctx.clearRect(0, 0, 1280, 720);
    ctx.drawImage(assets.scene, 0, 0, 1280, 720);
    if (state.puzzle.cabinet === 'unlocked') {
      drawCabinetOpen(ctx, CABINET_RECT);
    }
    ctx.drawImage(assets.ansel, ANSEL.x, ANSEL.y, ANSEL.w, ANSEL.h);
    // Rain over the window: light always, heavier when the storm is the focus.
    drawRain(ctx, rain, t, WINDOW_RECT, state.windowFocus ? 0.55 : 0.28);
    if (state.puzzle.lamp === 'lit') {
      // Warm wash over the room, a breathing glow, and the beam sweeping
      // the sea through the window.
      ctx.fillStyle = 'rgba(242, 165, 65, 0.07)';
      ctx.fillRect(0, 0, 1280, 720);
      drawLampGlow(ctx, LAMP_HEAD.x, LAMP_HEAD.y, 300, t, 1);
      const sweep = 2.92 + Math.sin(t * 0.45) * 0.12;
      drawBeam(ctx, LAMP_HEAD.x, LAMP_HEAD.y, sweep, 760, 80, 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 240, 200, 0.95)';
      ctx.beginPath();
      ctx.arc(LAMP_HEAD.x, LAMP_HEAD.y, 24 + 3 * Math.sin(t * 3.1), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (state.windowFocus) {
      drawWindowFocus(ctx, 1280, 720, WINDOW_RECT);
    }
    if (state.hoveredId) {
      drawHoverGlow(ctx, HOTSPOTS[state.hoveredId]);
    }
  }

  function stagePoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width / 1280;
    return {
      x: (event.clientX - rect.left) / scale,
      y: (event.clientY - rect.top) / scale,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = stagePoint(event);
    const id = hitHotspot(p.x, p.y);
    canvas.style.cursor = id ? 'pointer' : 'default';
    hooks.onHover(id);
  });

  canvas.addEventListener('mouseleave', () => hooks.onHover(null));

  canvas.addEventListener('click', (event) => {
    const p = stagePoint(event);
    const id = hitHotspot(p.x, p.y);
    if (id) hooks.onHotspotClick(id);
    else hooks.onBackgroundClick();
  });

  return { draw };
}
