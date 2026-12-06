// dialogue.js — Ansel's lines, and the dialogue bar that shows them. All
// text is code-native (never baked into the painting). The opening line is
// the one the cover shows.

export const LINES = {
  OPENING: "Storm's coming. The light must burn before dark — and the lamp's gone cold.",
  CABINET_LOCKED: 'Locked tight. The brass key — where did I leave it?',
  CABINET_UNLOCKED: "The wick's ready. Now — a flame.",
  CABINET_ALREADY_OPEN: "Already open. The wick's ready and waiting.",
  CABINET_OPEN: "The wick's ready. Now — a flame.",
  LAMP_COLD: 'Cold iron. It needs a wick and a flame.',
  LAMP_LIT: 'There she burns.',
  NO_WICK: "No wick. The flame can't catch.",
  WIN: "There she burns. The ships will find their way home tonight.",
  HINT_STORM: "Storm's coming. The light must burn before dark.",
  HINT_KEY: "The cabinet holds the wick. The key's in my hand already.",
  KEY_ON_LAMP: 'The lamp takes a flame, not a key.',
  KEY_ON_WINDOW: "The key won't hold back a storm.",
  MATCHES_ON_CABINET: 'The cabinet is wood and brass. It needs the key.',
  MATCHES_ON_WINDOW: "A match won't light the sea.",
  NOTHING: '…',
};

export function lineText(lineKey) {
  return LINES[lineKey] ?? LINES.NOTHING;
}

// Show a line in the dialogue bar (and the screen-reader status line).
export function showDialogue(lineEl, statusEl, lineKey) {
  const text = lineText(lineKey);
  lineEl.textContent = text;
  if (statusEl) statusEl.textContent = `Ansel: ${text}`;
  return text;
}
