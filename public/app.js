import { groupScores, scoreRound } from './scoring.mjs';

const sampleTeammates = [
  { id: 'morgan', name: 'Morgan', avatar: '\u{1F33B}', fact: 'I can juggle three oranges.' },
  { id: 'casey', name: 'Casey', avatar: '\u{1F319}', fact: 'I once took a train across Australia.' },
  { id: 'alex', name: 'Alex', avatar: '\u{1F3A8}', fact: 'I have a sketchbook full of cafe menus.' },
];
const sampleScores = [3, 2, 1];
const screens = ['join', 'match', 'results'].map((id) => document.getElementById(id));
const joinForm = document.getElementById('join-form');
const matchForm = document.getElementById('match-form');
const roster = document.getElementById('roster');
const factList = document.getElementById('facts');
let roundFacts = [];

function showScreen(id) {
  for (const screen of screens) screen.hidden = screen.id !== id;
  document.querySelector(`#${id} h1`).focus();
}

function shuffledFacts(players) {
  const facts = players.map(({ id, fact }) => ({ owner: id, text: fact }));
  for (let index = facts.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [facts[index], facts[swap]] = [facts[swap], facts[index]];
  }
  return facts;
}

function renderFact(fact, index, players) {
  const row = document.createElement('div');
  row.className = 'fact';
  const label = document.createElement('label');
  const select = document.createElement('select');
  select.id = `guess-${index}`;
  select.name = select.id;
  select.required = true;
  const placeholder = new Option('Choose a teammate', '', true, true);
  placeholder.disabled = true;
  select.add(placeholder);
  for (const player of players) {
    select.add(new Option(`${player.avatar} ${player.name}${player.id === 'you' ? ' (you)' : ''}`, player.id));
  }
  label.htmlFor = select.id;
  label.textContent = `${index + 1}. ${fact.text}`;
  row.append(label, select);
  return row;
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

  roster.replaceChildren(...players.map(({ avatar, name, id }) => {
    const item = document.createElement('li');
    item.textContent = `${avatar} ${name}${id === 'you' ? ' (you)' : ''}`;
    return item;
  }));
  factList.replaceChildren(...roundFacts.map((fact, index) => renderFact(fact, index, players)));
  showScreen('match');
});

matchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const entry = new FormData(matchForm);
  const guesses = roundFacts.map((_, index) => entry.get(`guess-${index}`));
  const scores = groupScores(scoreRound(roundFacts, guesses), sampleScores);
  document.getElementById('scores').replaceChildren(...scores.map((score) => {
    const item = document.createElement('li');
    item.textContent = `${score} of ${roundFacts.length} correct`;
    return item;
  }));
  document.getElementById('baseline').textContent =
    `A score of 2 out of ${roundFacts.length} can come from matching your own fact and picking the same teammate for every other fact.`;
  showScreen('results');
});

document.getElementById('restart').addEventListener('click', () => {
  joinForm.reset();
  roundFacts = [];
  roster.replaceChildren();
  factList.replaceChildren();
  document.getElementById('scores').replaceChildren();
  showScreen('join');
});
