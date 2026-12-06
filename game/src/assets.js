// assets.js — the game's four images, and the preload that loads them.
// Paths are relative to game/ (the game is served from game/'s root).

export const ASSET_PATHS = {
  scene: 'assets/scene-lamp-room.png',
  ansel: 'assets/keeper-ansel.png',
  key: 'assets/icon-key.png',
  matches: 'assets/icon-matches.png',
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`cannot load ${src}`));
    img.src = src;
  });
}

export async function loadAssets() {
  const entries = await Promise.all(
    Object.entries(ASSET_PATHS).map(async ([name, src]) => [name, await loadImage(src)]),
  );
  return Object.fromEntries(entries);
}
