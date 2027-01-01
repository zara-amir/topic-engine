import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDisplayDayNumber,
  getNextDayNumber,
  isDuplicateTopic,
  isValidTopicEntry,
  loadHistory,
  normalizeTopicTitle,
  pickBalancedCategory,
  saveHistory,
  sortHistoryNewestFirst,
  STORAGE_KEY,
} from './storage';
import { formatAllPlatformsBundle, formatPostForPlatform } from './formatPost';
import type { TopicEntry } from '../types/topic';

const sampleDay1: TopicEntry = {
  id: 'day-1-test',
  dayNumber: 1,
  title: 'The Lindy Effect',
  category: 'Psychology',
  hook: 'The longer a non-perishable idea has survived, the longer it will probably keep surviving.',
  bullets: [
    'Technology depreciates with age, while proven ideas often grow stronger.',
    'A book read for 500 years is likelier to last another 500 than last week’s bestseller.',
    'Time itself acts as the harshest possible quality filter.',
  ],
  analogy:
    'Like a cast-iron skillet that outlives ten generations of trendy non-stick pans.',
  createdAt: '2027-01-01T10:00:00.000Z',
};

const sampleDay2: TopicEntry = {
  ...sampleDay1,
  id: 'day-2-test',
  dayNumber: 2,
  title: 'TCP Three-Way Handshake',
  category: 'Tech',
  createdAt: '2027-01-02T10:00:00.000Z',
};

test('normalizeTopicTitle strips punctuation, case, and extra spaces', () => {
  assert.equal(normalizeTopicTitle('  The   Lindy-Effect! '), 'the lindy effect');
  assert.equal(normalizeTopicTitle('TCP/IP Handshake'), 'tcp ip handshake');
});

test('isDuplicateTopic detects matching normalized titles', () => {
  const existing = ['The Lindy Effect', 'Dunning–Kruger Effect'];
  assert.equal(isDuplicateTopic('the lindy effect!', existing), true);
  assert.equal(isDuplicateTopic('Dunning Kruger Effect', existing), true);
  assert.equal(isDuplicateTopic('Benford’s Law', existing), false);
});

test('getNextDayNumber and getDisplayDayNumber start at Day 1 and clamp at 365', () => {
  assert.equal(getNextDayNumber([]), 1);
  assert.equal(getDisplayDayNumber([], null), 1);
  assert.equal(getNextDayNumber([sampleDay1]), 2);
  assert.equal(getDisplayDayNumber([sampleDay1, sampleDay2], sampleDay1), 1);
  assert.equal(getNextDayNumber([{ ...sampleDay1, dayNumber: 365 }]), 365);
});

test('pickBalancedCategory avoids the two most recent categories', () => {
  const picked = pickBalancedCategory(['Tech', 'Science'], () => 0);
  assert.equal(picked, 'History');
  assert.notEqual(picked, 'Tech');
  assert.notEqual(picked, 'Science');
});

test('sortHistoryNewestFirst orders descending by dayNumber', () => {
  const sorted = sortHistoryNewestFirst([sampleDay1, sampleDay2]);
  assert.equal(sorted[0].dayNumber, 2);
  assert.equal(sorted[1].dayNumber, 1);
});

test('loadHistory and saveHistory round-trip valid entries and skip corrupted items', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, val: string) => {
      map.set(key, val);
    },
  };

  assert.equal(saveHistory([sampleDay1], mockStorage), true);
  assert.equal(loadHistory(mockStorage).length, 1);
  assert.equal(loadHistory(mockStorage)[0].title, 'The Lindy Effect');

  map.set(STORAGE_KEY, JSON.stringify([sampleDay1, { bad: true }]));
  const filtered = loadHistory(mockStorage);
  assert.equal(filtered.length, 1);
  assert.equal(isValidTopicEntry({ bad: true }), false);

  map.set(STORAGE_KEY, '{not valid json');
  assert.deepEqual(loadHistory(mockStorage), []);
});

test('formatPostForPlatform outputs tailored posts for X, Threads, and LinkedIn', () => {
  const xPost = formatPostForPlatform(sampleDay1, 'X');
  assert.match(xPost, /Day 1\/365 · The Lindy Effect/);
  assert.match(xPost, /• Technology depreciates/);
  assert.match(xPost, /Think of it like this:/);

  const threadsPost = formatPostForPlatform(sampleDay1, 'Threads');
  assert.match(threadsPost, /1\. Technology depreciates/);
  assert.match(threadsPost, /Real-world analogy:/);

  const linkedInPost = formatPostForPlatform(sampleDay1, 'LinkedIn');
  assert.match(linkedInPost, /→ Technology depreciates/);
  assert.match(linkedInPost, /Which part of this surprised you the most\?/);

  const bundle = formatAllPlatformsBundle(sampleDay1);
  assert.match(bundle, /--- X ---/);
  assert.match(bundle, /--- Threads ---/);
  assert.match(bundle, /--- LinkedIn ---/);
});
