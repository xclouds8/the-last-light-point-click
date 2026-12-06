// puzzle.js — the pure puzzle model for THE LAST LIGHT. The board model is
// the only truth: cabinet / wick / lamp / won. No DOM, no audio, no
// randomness. Every state transition in the design is a function here, and
// each one returns a dialogue line key (the text lives in dialogue.js).

export function createPuzzle() {
  return { cabinet: 'locked', wick: 'not-ready', lamp: 'unlit', won: false, hint: 0 };
}

export const HINT_KEYS = ['HINT_STORM', 'HINT_KEY'];

// Use an inventory item on a hotspot. Returns { lineKey, changed }.
export function useItemOn(puzzle, itemId, targetId) {
  if (itemId === 'key' && targetId === 'cabinet') {
    if (puzzle.cabinet === 'locked') {
      puzzle.cabinet = 'unlocked';
      puzzle.wick = 'ready';
      return { lineKey: 'CABINET_UNLOCKED', changed: true };
    }
    return { lineKey: 'ALREADY_OPEN', changed: false };
  }
  if (itemId === 'key' && targetId === 'lamp') {
    return { lineKey: 'KEY_ON_LAMP', changed: false };
  }
  if (itemId === 'key' && targetId === 'window') {
    return { lineKey: 'KEY_ON_WINDOW', changed: false };
  }
  if (itemId === 'matches' && targetId === 'lamp') {
    if (puzzle.lamp === 'lit') return { lineKey: 'LAMP_LIT', changed: false };
    if (puzzle.wick === 'ready') {
      puzzle.lamp = 'lit';
      puzzle.won = true;
      return { lineKey: 'WIN', changed: true };
    }
    // Teaching wrong order: matches are unlimited, so this can never
    // soft-lock. The feedback teaches the order.
    return { lineKey: 'NO_WICK', changed: false };
  }
  if (itemId === 'matches' && targetId === 'cabinet') {
    return { lineKey: 'MATCHES_ON_CABINET', changed: false };
  }
  if (itemId === 'matches' && targetId === 'window') {
    return { lineKey: 'MATCHES_ON_WINDOW', changed: false };
  }
  return { lineKey: 'NOTHING', changed: false };
}

// Click a hotspot with nothing selected. The window cycles its two hints.
export function clickHotspot(puzzle, targetId) {
  if (targetId === 'lamp') {
    return { lineKey: puzzle.lamp === 'lit' ? 'LAMP_LIT' : 'LAMP_COLD', changed: false };
  }
  if (targetId === 'cabinet') {
    return {
      lineKey: puzzle.cabinet === 'locked' ? 'CABINET_LOCKED' : 'CABINET_OPEN',
      changed: false,
    };
  }
  if (targetId === 'window') {
    const lineKey = HINT_KEYS[puzzle.hint];
    puzzle.hint = (puzzle.hint + 1) % HINT_KEYS.length;
    return { lineKey, changed: true };
  }
  return { lineKey: 'NOTHING', changed: false };
}

export function resetPuzzle(puzzle) {
  puzzle.cabinet = 'locked';
  puzzle.wick = 'not-ready';
  puzzle.lamp = 'unlit';
  puzzle.won = false;
  puzzle.hint = 0;
}
