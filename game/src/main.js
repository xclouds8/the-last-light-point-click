// main.js — boot, game loop, input, and the screenshot staging hook.
// The game is a fixed 1280x720 stage, scaled to fit the browser window.
// ?shot=cover|cabinet|window|win&seed=1 stages one deterministic frame for
// screenshots (no animation loop, fixed time, seeded rain) so a capture is
// byte-stable. window.__LASTLIGHT__ exposes the puzzle for playtesting.

import { loadAssets } from './assets.js';
import { createAudio } from './audio.js';
import { showDialogue } from './dialogue.js';
import { createInventory } from './inventory.js';
import { clickHotspot, createPuzzle, resetPuzzle, useItemOn } from './puzzle.js';
import { createScene } from './scene.js';

const SHOT_TIME = 1.0;

function parseQuery() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get('shot') ?? 'play', seed: Number(q.get('seed') ?? '1') };
}

async function boot() {
  const { shot } = parseQuery();
  const assets = await loadAssets();
  const puzzle = createPuzzle();
  const audio = createAudio();

  const stage = document.getElementById('stage');
  const canvas = document.getElementById('scene');
  const lineEl = document.getElementById('line');
  const statusEl = document.getElementById('status');
  const hoverLabel = document.getElementById('hoverLabel');
  const banner = document.getElementById('banner');
  const againBtn = document.getElementById('againBtn');
  const muteBtn = document.getElementById('muteBtn');

  const state = { puzzle, hoveredId: null, windowFocus: false };

  function say(lineKey) {
    showDialogue(lineEl, statusEl, lineKey);
  }

  function showWin() {
    banner.style.display = 'block';
    againBtn.style.display = 'block';
  }

  function hideWin() {
    banner.style.display = 'none';
    againBtn.style.display = 'none';
  }

  function resetGame() {
    resetPuzzle(puzzle);
    inventory.clearSelection();
    state.windowFocus = false;
    state.hoveredId = null;
    hideWin();
    say('OPENING');
  }

  const inventory = createInventory(
    document.getElementById('inventory'),
    () => { audio.ensure(); audio.click(); },
  );

  function useSelectedOn(targetId) {
    const itemId = inventory.selected();
    if (!itemId) return false;
    audio.ensure();
    const result = useItemOn(puzzle, itemId, targetId);
    state.windowFocus = false;
    if (itemId === 'matches' && targetId === 'lamp' && result.changed) {
      audio.strike();
      audio.flare();
      showWin();
    } else if (itemId === 'key' && targetId === 'cabinet' && result.changed) {
      audio.creak();
    } else if (result.changed) {
      audio.knock();
    } else {
      audio.knock();
    }
    say(result.lineKey);
    inventory.clearSelection();
    return true;
  }

  function clickTarget(targetId) {
    audio.ensure();
    const result = clickHotspot(puzzle, targetId);
    state.windowFocus = targetId === 'window';
    if (targetId === 'window') audio.knock();
    say(result.lineKey);
  }

  const scene = createScene(canvas, assets, {
    onHover(id) {
      state.hoveredId = id;
      if (id) {
        hoverLabel.textContent = { lamp: 'The great lamp', cabinet: 'Lamp cabinet', window: 'Storm window' }[id];
        hoverLabel.style.display = 'block';
      } else {
        hoverLabel.style.display = 'none';
      }
    },
    onHotspotClick(id) {
      if (!useSelectedOn(id)) clickTarget(id);
    },
    onBackgroundClick() {
      inventory.clearSelection();
    },
  });

  muteBtn.addEventListener('click', () => {
    audio.ensure();
    audio.setMuted(!audio.isMuted());
    muteBtn.classList.toggle('off', audio.isMuted());
  });

  againBtn.addEventListener('click', () => {
    audio.ensure();
    audio.click();
    resetGame();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      audio.ensure();
      audio.setMuted(!audio.isMuted());
      muteBtn.classList.toggle('off', audio.isMuted());
    } else if (event.key === 'r' || event.key === 'R') {
      resetGame();
    } else if (event.key === '1') {
      inventory.selectItem('key');
    } else if (event.key === '2') {
      inventory.selectItem('matches');
    } else if (event.key === 'Escape') {
      inventory.clearSelection();
    }
  });

  function fitStage() {
    const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = `scale(${s})`;
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  // Screenshot staging: one deterministic frame per shot, then stop.
  if (shot === 'cover') {
    say('OPENING');
    state.hoveredId = 'lamp';
    hoverLabel.textContent = 'The great lamp';
    hoverLabel.style.display = 'block';
    scene.draw(state, SHOT_TIME);
  } else if (shot === 'cabinet') {
    useItemOn(puzzle, 'key', 'cabinet');
    say('CABINET_UNLOCKED');
    state.hoveredId = 'cabinet';
    hoverLabel.textContent = 'Lamp cabinet';
    hoverLabel.style.display = 'block';
    scene.draw(state, SHOT_TIME);
  } else if (shot === 'window') {
    state.windowFocus = true;
    say('HINT_STORM');
    state.hoveredId = 'window';
    hoverLabel.textContent = 'Storm window';
    hoverLabel.style.display = 'block';
    scene.draw(state, SHOT_TIME);
  } else if (shot === 'win') {
    useItemOn(puzzle, 'key', 'cabinet');
    useItemOn(puzzle, 'matches', 'lamp');
    say('WIN');
    showWin();
    scene.draw(state, SHOT_TIME);
  } else {
    say('OPENING');
    let start = null;
    const loop = (now) => {
      if (start === null) start = now;
      const t = (now - start) / 1000;
      scene.draw(state, t);
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }

  // State hook for playtesting and screenshot drivers.
  window.__LASTLIGHT__ = {
    puzzle,
    clickHotspot: (id) => { clickTarget(id); return puzzle; },
    useItem: (item, target) => {
      inventory.selectItem(item);
      useSelectedOn(target);
      return puzzle;
    },
    reset: resetGame,
    selected: () => inventory.selected(),
  };
}

boot().catch((err) => {
  const statusEl = document.getElementById('status');
  if (statusEl) statusEl.textContent = `Failed to start: ${err.message}`;
  throw err;
});
