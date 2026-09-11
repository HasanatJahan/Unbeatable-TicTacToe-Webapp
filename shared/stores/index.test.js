const test = require('node:test');
const assert = require('node:assert/strict');

const { createStatsStore } = require('./index');

const UPSTASH = {
  UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'token-123',
};

test('no configuration selects the JSON file store', () => {
  const store = createStatsStore({}, { statsFile: '/tmp/stats.json' });

  assert.match(store.name, /^json file/);
  assert.equal(typeof store.read, 'function');
  assert.equal(typeof store.increment, 'function');
});

test('STATS_FILE overrides the default path', () => {
  const store = createStatsStore({ STATS_FILE: '/tmp/elsewhere.json' });
  assert.match(store.name, /elsewhere\.json/);
});

test('both Upstash variables select Upstash, without connecting', () => {
  const store = createStatsStore(UPSTASH);

  assert.equal(store.name, 'upstash redis');
  assert.equal(typeof store.read, 'function');
  assert.equal(typeof store.increment, 'function');
});

test('half-configured Upstash fails loudly instead of writing to a local file', () => {
  // Silently falling back would look fine in a deploy log, then reset the
  // scoreboard on every redeploy.
  assert.throws(
    () => createStatsStore({ UPSTASH_REDIS_REST_URL: UPSTASH.UPSTASH_REDIS_REST_URL }),
    /Set both UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN/
  );
  assert.throws(
    () => createStatsStore({ UPSTASH_REDIS_REST_TOKEN: 'token-123' }),
    /Set both UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN/
  );
});

test('both stores expose the same contract', () => {
  const file = createStatsStore({}, { statsFile: '/tmp/stats.json' });
  const upstash = createStatsStore(UPSTASH);

  for (const method of ['read', 'increment']) {
    assert.equal(typeof file[method], 'function');
    assert.equal(typeof upstash[method], 'function');
  }
});
