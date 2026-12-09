import { PRICES } from '../config.js';
import { setArt } from '../art/svg-art.js';
import { app } from '../state.js';
import { el, button, openModal, closeModal } from './modals.js';
import { buyDeck, buyObject, buyLook, equipLook, setActiveDeck, setAvatar, canAfford } from '../shop.js';
import { confetti } from '../game/effects.js';
import { play } from '../audio.js';
import { vibrate } from '../haptics.js';
import { priceTag } from './widgets.js';

// Purchase modal for one locked object (MDD section 9).
export function openPurchase(item) {
  openModal('Unlock', (m) => {
    const save = app.store.get();
    const art = el('div', `unlock-art r-${item.rarity}`); setArt(art, item);
    const missing = item.price - save.coins;
    const buy = button(missing > 0 ? `Need ${missing} more` : `Buy  ${item.price}`, 'reward-btn', () => {
      let ok = false;
      app.store.update((d) => { ok = buyObject(d, item); });
      if (ok) closeModal(() => openUnlocked({ kind: 'object', item }));
    });
    buy.disabled = missing > 0;
    m.append(art, el('p', 'reward-line outlined', item.name), el('p', 'rarity-line', item.rarity), buy);
  });
}

// "Buy this?" step shown before any shop purchase. Cancel just closes; Buy closes and then runs onBuy.
export function confirmBuy({ name, price, item, onBuy }) {
  openModal('Buy this?', (m) => {
    m.querySelector('.modal-close')?.remove();
    const art = el('div', 'unlock-art');
    if (item) setArt(art, item); else art.textContent = '🎨';
    const pay = el('p', 'confirm-text'); pay.append(document.createTextNode('Spend '), priceTag(price), document.createTextNode('?'));
    const row = el('div', 'btn-row'); row.style.justifyContent = 'center';
    row.append(button('Cancel', 'btn-cyan btn-big', closeModal), button('Buy', 'btn-cyan btn-green btn-big', () => closeModal(onBuy)));
    m.append(art, el('p', 'reward-line outlined', name), pay, row);
  });
}

export function purchaseDeck(deck) {
  let ok = false;
  app.store.update((d) => { ok = buyDeck(d, deck, app.items); });
  if (ok) openUnlocked({ kind: 'deck', deck });
  return ok;
}

export function purchaseLook(look) {
  let ok = false;
  app.store.update((d) => { ok = buyLook(d, look); });
  if (ok) openUnlocked({ kind: 'look', look });
  return ok;
}

// Unlock celebration: the new thing bounces in over confetti, with Equip and Close.
export function openUnlocked(what) {
  openModal('Unlocked!', (m) => {
    const stage = el('div', 'unlock-stage');
    const art = el('div', 'unlock-art bounce');
    let name = '', equipLabel = '', equip;
    if (what.kind === 'deck') {
      setArt(art, app.items.find((i) => i.deck === what.deck.id));
      name = `${what.deck.name} deck`; equipLabel = 'Equip deck';
      equip = (d) => setActiveDeck(d, what.deck.id);
    } else if (what.kind === 'object') {
      setArt(art, what.item); art.classList.add(`r-${what.item.rarity}`);
      name = what.item.name; equipLabel = 'Equip as avatar';
      equip = (d) => setAvatar(d, what.item.id);
    } else {
      art.textContent = what.look.kind === 'rim' ? '🎨' : '🖼️';
      art.style.color = what.look.color ?? '';
      name = what.look.name; equipLabel = 'Equip';
      equip = (d) => equipLook(d, what.look);
    }
    stage.append(art);
    const row = el('div', 'btn-row'); row.style.justifyContent = 'center'; row.style.marginTop = '12px';
    row.append(button(equipLabel, 'btn-cyan', () => { app.store.update((d) => { equip(d); }); closeModal(); }),
      button('Close', 'btn-cyan btn-red', () => closeModal()));
    m.append(stage, el('p', 'reward-line outlined', name), row);
    confetti(stage);
    play('unlock'); vibrate('unlock');
  });
}

export const mysteryPrice = PRICES.mystery;
export { canAfford };
