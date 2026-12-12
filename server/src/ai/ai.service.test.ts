import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeRanking } from './ai.service';

test('normalizeRanking filters unknown/duplicate refs, clamps and sorts', () => {
  const refToId = new Map([
    ['c1', 'id-1'],
    ['c2', 'id-2'],
    ['c3', 'id-3'],
  ]);
  const result = normalizeRanking(
    {
      matches: [
        { candidateRef: 'c2', score: 71.6, reason: 'Solid overlap.' },
        { candidateRef: 'c9', score: 99, reason: 'Hallucinated candidate.' },
        { candidateRef: ' c1 ', score: 140, reason: 'Great fit.' },
        { candidateRef: 'c2', score: 10, reason: 'Duplicate.' },
        { candidateRef: 'c3', score: -5, reason: '   ' },
      ],
    },
    refToId,
    10,
  );
  assert.deepEqual(result, [
    { candidateId: 'id-1', score: 100, reason: 'Great fit.' },
    { candidateId: 'id-2', score: 72, reason: 'Solid overlap.' },
  ]);
});

test('normalizeRanking respects maxResults', () => {
  const refToId = new Map([
    ['c1', 'a'],
    ['c2', 'b'],
  ]);
  const result = normalizeRanking(
    { matches: [{ candidateRef: 'c1', score: 50, reason: 'x' }, { candidateRef: 'c2', score: 60, reason: 'y' }] },
    refToId,
    1,
  );
  assert.deepEqual(result, [{ candidateId: 'b', score: 60, reason: 'y' }]);
});
