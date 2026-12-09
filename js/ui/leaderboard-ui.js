import { app } from '../state.js';
import { el } from './modals.js';
import { onTab, showTab, currentTab } from './nav.js';
import { getBoard, newestTs, soloKey, survivorKey } from '../leaderboard.js';
import { renderTabs } from './widgets.js';
import { fmtSec } from '../game/results.js';

const TABS = [{ id: 'survivor', label: 'Survivor' }, { id: 'solo', label: 'Solo' }];
let tab = 'survivor';
let deckId = null;

const screen = () => document.querySelector('[data-screen="leaderboard"]');
const active = () => currentTab() === 'leaderboard';
const ownedDecks = () => app.decks.filter((d) => app.store.get().unlockedDecks.includes(d.id));

export function goLeaderboard(which = 'survivor') { tab = which; showTab('leaderboard'); render(); }

const fmtDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

function row(rank, e, mine) {
  const r = el('div', `lb-row${mine ? ' mine' : ''}`);
  const avatar = app.itemsById.get(e.avatarItemId)?.emoji ?? '🙂';
  const score = tab === 'survivor' ? `${e.score}` : `${e.matches}`;
  const sub = tab === 'survivor' ? fmtDate(e.date) : `${fmtSec(e.timeMs)} · ${fmtDate(e.date)}`;
  r.append(el('b', 'lb-rank', rank), el('span', 'lb-avatar', avatar),
    Object.assign(el('div', 'lb-name'), { innerHTML: '' }), el('div', 'lb-score', score));
  r.querySelector('.lb-name').append(el('span', '', e.name), el('small', '', sub));
  return r;
}

export function render() {
  const root = screen();
  const save = app.store.get();
  root.querySelector('.tabs-slot').replaceChildren(renderTabs(TABS, tab, (id) => { tab = id; render(); }));
  const host = root.querySelector('.scroll');
  host.replaceChildren();

  if (!ownedDecks().some((d) => d.id === deckId)) deckId = save.activeDeck;
  const filter = el('div', 'deck-chips');          // deck filter shows only owned decks
  ownedDecks().forEach((d) => {
    const c = el('button', `chip-tab filter${d.id === deckId ? ' sel' : ''}`);
    c.append(el('b', '', d.name));
    c.addEventListener('pointerdown', () => { deckId = d.id; render(); });
    filter.append(c);
  });
  host.append(filter);

  let board, label = '';
  if (tab === 'survivor') board = getBoard(save, survivorKey(deckId));
  else {
    const { cardsPerRound, timeLimit } = save.settings;   // Solo boards depend on current settings
    board = getBoard(save, soloKey(deckId, cardsPerRound, timeLimit));
    label = `${cardsPerRound} cards · ${timeLimit ? `${timeLimit}s per card` : 'no time limit'}`;
    host.append(el('p', 'hint', label));
  }
  if (!board.length) { host.append(el('p', 'hint empty', 'Play a game to set the first score.')); return; }
  const newest = newestTs(board);
  const list = el('div', 'lb-list');
  board.forEach((e, i) => list.append(row(i + 1, e, e.ts === newest)));
  host.append(list);
}

export function initLeaderboard() {
  onTab((t) => { if (t === 'leaderboard') render(); });
  app.store.subscribe(() => { if (active()) render(); });
  render();
}
