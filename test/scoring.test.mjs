import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rankFacts } from '../public/scoring.mjs';

const facts = [
  { owner: 'casey' },
  { owner: 'you' },
  { owner: 'morgan' },
  { owner: 'alex' },
];

test('ranks facts by correct group matches, including zero and ties', () => {
  const ballots = [
    ['morgan', 'you', 'casey', 'alex'],
    ['morgan', 'you', 'alex', 'casey'],
    ['alex', 'you', 'morgan', 'casey'],
  ];
  assert.deepEqual(rankFacts(facts, ballots), [
    { index: 1, correct: 3 },
    { index: 2, correct: 1 },
    { index: 3, correct: 1 },
    { index: 0, correct: 0 },
  ]);
});

test('counts each correct match in a perfect ballot', () => {
  assert.deepEqual(rankFacts(facts, [['casey', 'you', 'morgan', 'alex']]), [
    { index: 0, correct: 1 },
    { index: 1, correct: 1 },
    { index: 2, correct: 1 },
    { index: 3, correct: 1 },
  ]);
});
