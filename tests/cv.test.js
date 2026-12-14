import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEmptyCV,
  createSampleCV,
  parseBullets,
  parseSkills,
  calculateATSScore,
} from '../src/utils/cv.js';

test('parseBullets cleans bullet prefixes and blank lines', () => {
  assert.deepEqual(parseBullets('- Item satu\n• Item dua\n\n* Item tiga'), [
    'Item satu',
    'Item dua',
    'Item tiga',
  ]);
});

test('parseSkills splits comma and newline lists', () => {
  assert.deepEqual(parseSkills('JS, React\nNode.js, '), ['JS', 'React', 'Node.js']);
});

test('calculateATSScore scores empty CV as 0 and sample CV as 100', () => {
  assert.equal(calculateATSScore(createEmptyCV()), 0);
  assert.equal(calculateATSScore(createSampleCV()), 100);
});
