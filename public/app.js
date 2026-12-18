import { rankFacts } from './scoring.mjs';

const sampleTeammates = [
  { id: 'morgan', name: 'Morgan', avatar: '\u{1F33B}', fact: 'I can juggle three oranges.' },
  { id: 'casey', name: 'Casey', avatar: '\u{1F319}', fact: 'I once took a train across Australia.' },
  { id: 'alex', name: 'Alex', avatar: '\u{1F3A8}', fact: 'I have a sketchbook full of cafe menus.' },
];
const sampleBallots = [
  { you: 'casey', morgan: 'morgan', casey: 'you', alex: 'alex' },
  { you: 'alex', morgan: 'you', casey: 'casey', alex: 'morgan' },
  { you: 'morgan', morgan: 'you', casey: 'casey', alex: 'alex' },
];
const screens = ['join', 'match'].map((id) => document.getElementById(id));
const matchBoard = document.getElementById('match');
const stages = document.querySelectorAll('[data-stage]');
const joinForm = document.getElementById('join-form');
const matchForm = document.getElementById('match-form');
const roster = document.getElementById('roster');
const factList = document.getElementById('facts');
const matchProgress = document.getElementById('match-progress');
const resultsButton = matchForm.querySelector('button[type="submit"]');
const emptySlotText = 'Drop a name here';
let roundFacts = [];
let guesses = [];
let selectedTile;
let drag;
let suppressClick = false;
let audio;

function showScreen(id) {
  const results = id === 'results';
  const screenId = results ? 'match' : id;
  for (const screen of screens) screen.hidden = screen.id !== screenId;
  document.getElementById('match-title').textContent = results ? 'Round results' : 'Match the facts';
  for (const elementId of ['match-help', 'name-tray', 'match-controls']) {
    document.getElementById(elementId).hidden = results;
  }
  for (const elementId of ['results-help', 'results-controls']) {
    document.getElementById(elementId).hidden = !results;
  }
  for (const stage of stages) {
    if (stage.dataset.stage === id) stage.setAttribute('aria-current', 'step');
    else stage.removeAttribute('aria-current');
  }
  document.querySelector(`#${screenId} h1`).focus();
}

function updateMatchProgress() {
  const count = guesses.filter(Boolean).length;
  for (const tile of roster.querySelectorAll('.name-tile')) {
    tile.parentElement.hidden = guesses.includes(tile.dataset.player);
  }
  document.getElementById('tray-label').textContent =
    count === roundFacts.length ? 'All names placed' : 'Available names';
  matchProgress.textContent = `${count} / ${roundFacts.length} assigned`;
  resultsButton.disabled = count !== roundFacts.length;
}

function shuffledFacts(players) {
  const facts = players.map(({ id, fact }) => ({ owner: id, text: fact }));
  for (let index = facts.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [facts[index], facts[swap]] = [facts[swap], facts[index]];
  }
  return facts;
}

function renderFact(fact, index) {
  const row = document.createElement('div');
  row.className = 'fact';
  row.dataset.index = index;
  const label = document.createElement('span');
  label.id = `fact-text-${index}`;
  label.className = 'fact-text';
  const slot = document.createElement('button');
  slot.type = 'button';
  slot.className = 'match-slot';
  slot.id = `guess-${index}`;
  slot.setAttribute('aria-labelledby', `${label.id} ${slot.id}`);
  slot.textContent = emptySlotText;
  slot.addEventListener('click', () => {
    if (selectedTile) assign(row, selectedTile.dataset.player);
    else if (guesses[index]) {
      setGuess(row, '');
      updateMatchProgress();
    } else {
      matchProgress.textContent = 'Select a name from the roster first.';
      roster.querySelector('li:not([hidden]) button')?.focus();
    }
  });
  const number = document.createElement('span');
  number.className = 'fact-number';
  number.setAttribute('aria-hidden', 'true');
  number.textContent = String(index + 1).padStart(2, '0');
  label.textContent = fact.text;
  row.append(number, label, slot);
  return row;
}

function playClick() {
  if (!window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    const play = () => {
      const tone = audio.createOscillator();
      const envelope = audio.createGain();
      const now = audio.currentTime;
      tone.frequency.setValueAtTime(740, now);
      tone.frequency.exponentialRampToValueAtTime(400, now + 0.035);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(0.075, now + 0.004);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      tone.connect(envelope).connect(audio.destination);
      tone.start(now);
      tone.stop(now + 0.055);
    };
    if (audio.state === 'running') play();
    else audio.resume().then(play).catch((error) => console.warn('Match click audio unavailable:', error));
  } catch (error) {
    console.warn('Match click audio unavailable:', error);
  }
}

function setGuess(row, player) {
  const slot = row.querySelector('.match-slot');
  guesses[Number(row.dataset.index)] = player;
  slot.textContent = player ? roster.querySelector(`[data-player="${player}"]`).textContent : emptySlotText;
  slot.classList.toggle('assigned', Boolean(player));
  return slot;
}

function assign(row, player, source) {
  if (source === row || (!source && guesses.includes(player))) return;
  if (source) setGuess(source, guesses[Number(row.dataset.index)]);
  const slot = setGuess(row, player);
  selectedTile?.setAttribute('aria-pressed', 'false');
  selectedTile = undefined;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    slot.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }],
      { duration: 200, easing: 'ease-out' });
  }
  updateMatchProgress();
  slot.focus({ preventScroll: true });
  playClick();
}

roster.addEventListener('click', (event) => {
  const tile = event.target.closest('.name-tile');
  if (!tile) return;
  selectedTile?.setAttribute('aria-pressed', 'false');
  selectedTile = tile === selectedTile ? undefined : tile;
  selectedTile?.setAttribute('aria-pressed', 'true');
});

matchBoard.addEventListener('click', (event) => {
  if (!suppressClick || event.detail === 0) return;
  suppressClick = false;
  event.preventDefault();
  event.stopPropagation();
}, { capture: true });

matchBoard.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || drag) return;
  suppressClick = false;
  const handle = event.target.closest('.name-tile, .match-slot.assigned');
  if (!handle) return;
  drag = { handle, source: handle.closest('.fact'), pointer: event.pointerId, x: event.clientX, y: event.clientY };
  handle.setPointerCapture(event.pointerId);
});

matchBoard.addEventListener('pointermove', (event) => {
  if (drag?.pointer !== event.pointerId) return;
  if (!drag.ghost) {
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
    drag.ghost = document.createElement('span');
    drag.ghost.className = 'drag-ghost';
    drag.ghost.textContent = drag.handle.textContent;
    drag.ghost.setAttribute('aria-hidden', 'true');
    document.body.append(drag.ghost);
  }
  drag.ghost.style.left = `${event.clientX}px`;
  drag.ghost.style.top = `${event.clientY}px`;
  const row = document.elementFromPoint(event.clientX, event.clientY)?.closest('.fact');
  drag.row?.classList.remove('drop-ready');
  if (row !== drag.source) row?.classList.add('drop-ready');
  drag.row = row;
});

function finishDrag(event) {
  if (drag?.pointer !== event.pointerId) return;
  const { handle, source, ghost, row } = drag;
  drag = undefined;
  row?.classList.remove('drop-ready');
  if (!ghost) return;
  ghost.remove();
  suppressClick = true;
  if (event.type === 'pointerup') {
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('.fact');
    if (target) assign(target, source ? guesses[Number(source.dataset.index)] : handle.dataset.player, source);
  }
}

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  matchBoard.addEventListener(type, finishDrag);
}

joinForm.addEventListener('input', ({ target }) => {
  if (target.name === 'name' || target.name === 'fact') {
    target.setCustomValidity(target.value.trim() ? '' : 'Enter more than just spaces.');
  }
});

joinForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const entry = new FormData(joinForm);
  const player = {
    id: 'you',
    name: entry.get('name').trim(),
    fact: entry.get('fact').trim(),
    avatar: entry.get('avatar'),
  };
  const players = [player, ...sampleTeammates];
  roundFacts = shuffledFacts(players);
  guesses = Array(roundFacts.length).fill('');

  roster.replaceChildren(...players.map(({ avatar, name, id }) => {
    const item = document.createElement('li');
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'name-tile';
    tile.dataset.player = id;
    tile.setAttribute('aria-pressed', 'false');
    tile.textContent = `${avatar} ${name}${id === 'you' ? ' (you)' : ''}`;
    item.append(tile);
    return item;
  }));
  factList.replaceChildren(...roundFacts.map(renderFact));
  updateMatchProgress();
  showScreen('match');
});

matchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (drag || resultsButton.disabled || resultsButton.closest('[hidden]')) return;
  const ballots = [guesses, ...sampleBallots.map((ballot) => roundFacts.map(({ owner }) => ballot[owner]))];
  const rows = [...factList.children];
  factList.replaceChildren(...rankFacts(roundFacts, ballots).map(({ index, correct }, rank) => {
    const row = rows[index];
    row.querySelector('.fact-number').textContent = String(rank + 1).padStart(2, '0');
    const indicator = document.createElement('div');
    indicator.className = 'fact-result';
    const meter = document.createElement('span');
    meter.className = 'score-meter';
    meter.setAttribute('aria-hidden', 'true');
    for (let segmentIndex = 0; segmentIndex < ballots.length; segmentIndex++) {
      const segment = document.createElement('span');
      segment.classList.toggle('filled', segmentIndex < correct);
      meter.append(segment);
    }
    const value = document.createElement('span');
    value.textContent = `${correct} of ${ballots.length} correct`;
    indicator.append(meter, value);
    row.querySelector('.match-slot').replaceWith(indicator);
    return row;
  }));
  roster.replaceChildren();
  showScreen('results');
});

document.getElementById('restart').addEventListener('click', () => {
  joinForm.reset();
  roundFacts = [];
  selectedTile = undefined;
  roster.replaceChildren();
  factList.replaceChildren();
  showScreen('join');
});
