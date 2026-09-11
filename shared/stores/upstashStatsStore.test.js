const test = require('node:test');
const assert = require('node:assert/strict');

const { createUpstashStatsStore } = require('./upstashStatsStore');

/**
 * A stand-in for Upstash's REST endpoint.
 *
 * These tests pin down what this store sends and how it reads replies. They do
 * not prove Upstash behaves this way: that needs real credentials, and is the
 * one check deferred to a live database.
 */
function fakeUpstash({ replies, ok = true, status = 200 }) {
  const requests = [];
  const fetchImpl = async (url, options) => {
    requests.push({ url, options, commands: JSON.parse(options.body) });
    return {
      ok,
      status,
      json: async () => replies,
    };
  };
  return { fetchImpl, requests };
}

const creds = ['https://example.upstash.io', 'token-123'];

test('read sends one HMGET for the three fields, in order', async () => {
  const { fetchImpl, requests } = fakeUpstash({
    replies: [{ result: ['0', '4', '5'] }],
  });
  const store = createUpstashStatsStore(...creds, { fetchImpl });

  assert.deepEqual(await store.read(), { humanWins: 0, robotWins: 4, draws: 5 });
  assert.deepEqual(requests[0].commands, [
    ['HMGET', 'tictactoe:stats', 'humanWins', 'robotWins', 'draws'],
  ]);
});

test('an empty database reads as zeroes, matching the other stores', async () => {
  const { fetchImpl } = fakeUpstash({ replies: [{ result: [null, null, null] }] });
  const store = createUpstashStatsStore(...creds, { fetchImpl });

  assert.deepEqual(await store.read(), { humanWins: 0, robotWins: 0, draws: 0 });
});

test('increment bumps the field and reads all three back in one round trip', async () => {
  const { fetchImpl, requests } = fakeUpstash({
    replies: [{ result: 6 }, { result: ['0', '4', '6'] }],
  });
  const store = createUpstashStatsStore(...creds, { fetchImpl });

  assert.deepEqual(await store.increment('draws'), {
    humanWins: 0,
    robotWins: 4,
    draws: 6,
  });
  assert.equal(requests.length, 1, 'must be a single HTTP call');
  assert.deepEqual(requests[0].commands, [
    ['HINCRBY', 'tictactoe:stats', 'draws', 1],
    ['HMGET', 'tictactoe:stats', 'humanWins', 'robotWins', 'draws'],
  ]);
});

test('the token is sent as a bearer credential', async () => {
  const { fetchImpl, requests } = fakeUpstash({ replies: [{ result: [] }] });
  await createUpstashStatsStore(...creds, { fetchImpl }).read();

  assert.equal(requests[0].options.headers.Authorization, 'Bearer token-123');
  assert.equal(requests[0].options.method, 'POST');
});

test('a trailing slash on the URL does not produce a double slash', async () => {
  const { fetchImpl, requests } = fakeUpstash({ replies: [{ result: [] }] });
  const store = createUpstashStatsStore('https://example.upstash.io/', 't', { fetchImpl });
  await store.read();

  assert.equal(requests[0].url, 'https://example.upstash.io/pipeline');
});

test('an HTTP failure throws rather than reporting zeroes', async () => {
  const { fetchImpl } = fakeUpstash({ replies: [], ok: false, status: 401 });
  const store = createUpstashStatsStore(...creds, { fetchImpl });

  await assert.rejects(() => store.read(), /Upstash request failed \(401\)/);
});

test('a command-level error throws and names the command', async () => {
  const { fetchImpl } = fakeUpstash({
    replies: [{ result: 1 }, { error: 'WRONGTYPE' }],
  });
  const store = createUpstashStatsStore(...creds, { fetchImpl });

  await assert.rejects(() => store.increment('draws'), /command 1 failed: WRONGTYPE/);
});

test('unparseable values fall back to zero rather than NaN', async () => {
  const { fetchImpl } = fakeUpstash({ replies: [{ result: ['nope', '4', undefined] }] });
  const store = createUpstashStatsStore(...creds, { fetchImpl });

  assert.deepEqual(await store.read(), { humanWins: 0, robotWins: 4, draws: 0 });
});
