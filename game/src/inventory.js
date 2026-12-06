// inventory.js — the inventory strip: exactly two objects (brass key,
// matchbox), always visible at the bottom. Click a slot to select it (a
// bright outline marks the selection); click it again, or press Escape,
// to put it down. Using a selected item on a hotspot is the whole puzzle.

export const ITEMS = [
  { id: 'key', name: 'Brass key', icon: 'assets/icon-key.png' },
  { id: 'matches', name: 'Matchbox', icon: 'assets/icon-matches.png' },
];

export function createInventory(rootEl, onSelect) {
  const slots = new Map();
  for (const item of ITEMS) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.dataset.item = item.id;
    const img = document.createElement('img');
    img.src = item.icon;
    img.alt = item.name;
    const label = document.createElement('div');
    label.className = 'lbl';
    label.textContent = item.name;
    slot.append(img, label);
    slot.addEventListener('click', () => onSelect(item.id));
    rootEl.appendChild(slot);
    slots.set(item.id, slot);
  }

  let selectedId = null;

  function render() {
    for (const [id, slot] of slots) slot.classList.toggle('sel', id === selectedId);
  }

  function selectItem(id) {
    selectedId = selectedId === id ? null : id;
    render();
    return selectedId;
  }

  function clearSelection() {
    selectedId = null;
    render();
  }

  function selected() {
    return selectedId;
  }

  render();
  return { selectItem, clearSelection, selected };
}
