import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupScores, scoreRound } from '../public/scoring.mjs';

const facts = [
  { owner: 'casey' },
  { owner: 'you' },
  { owner: 'morgan' },
  { owner: 'alex' },
];

test('scores a perfect round in displayed fact order', () => {
  assert.equal(scoreRound(facts, ['casey', 'you', 'morgan', 'alex']), 4);
});

test('counts the own-fact and repeated-teammate baseline', () => {
  assert.equal(scoreRound(facts, ['casey', 'you', 'casey', 'casey']), 2);
  assert.equal(scoreRound(facts, ['you', 'you', 'you', 'you']), 1);
});

test('returns only descending scores and preserves ties', () => {
  assert.deepEqual(groupScores(2, [1, 3, 2]), [3, 2, 2, 1]);
});
