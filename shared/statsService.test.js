const test = require('node:test');
const assert = require('node:assert/strict');

const { createStatsService, VALID_RESULTS } = require('./statsService');

/** A StatsStore that records what it was asked to do. */
function fakeStore(totals = { humanWins: 0, robotWins: 0, draws: 0 }) {
  const calls = [];
  return {
    calls,
    async read() {
      calls.push(['read']);
      return totals;
    },
    async increment(field) {
      calls.push(['increment', field]);
      return { ...totals, [field]: totals[field] + 1 };
    },
  };
}

test('getStats returns 200 and the store totals', async () => {
  const store = fakeStore({ humanWins: 0, robotWins: 4, draws: 5 });
  const { status, body } = await createStatsService(store).getStats();

  assert.equal(status, 200);
  assert.deepEqual(body, { humanWins: 0, robotWins: 4, draws: 5 });
  assert.deepEqual(store.calls, [['read']]);
});

test('each valid result maps to its own field and returns 201', async () => {
  const expected = { human: 'humanWins', robot: 'robotWins', draw: 'draws' };

  for (const [result, field] of Object.entries(expected)) {
    const store = fakeStore();
    const { status, body } = await createStatsService(store).recordGame(result);

    assert.equal(status, 201, `${result} should return 201`);
    assert.deepEqual(store.calls, [['increment', field]]);
    assert.equal(body[field], 1);
  }
});

test('an unknown result is rejected without touching the store', async () => {
  const store = fakeStore();
  const { status, body } = await createStatsService(store).recordGame('banana');

  assert.equal(status, 400);
  assert.equal(body.error, `result must be one of: ${VALID_RESULTS.join(', ')}`);
  assert.deepEqual(store.calls, [], 'a bad request must not reach the store');
});

test('a missing result is rejected the same way', async () => {
  for (const missing of [undefined, null, '']) {
    const store = fakeStore();
    const { status } = await createStatsService(store).recordGame(missing);
    assert.equal(status, 400);
    assert.deepEqual(store.calls, []);
  }
});

test('inherited object keys are not treated as valid results', async () => {
  // Guards against `constructor` or `toString` resolving through the prototype.
  const store = fakeStore();
  const { status } = await createStatsService(store).recordGame('constructor');

  assert.equal(status, 400);
  assert.deepEqual(store.calls, []);
});

test('store failures propagate so the adapter decides how to report them', async () => {
  const broken = {
    async read() {
      throw new Error('database down');
    },
    async increment() {
      throw new Error('database down');
    },
  };
  const service = createStatsService(broken);

  await assert.rejects(() => service.getStats(), /database down/);
  await assert.rejects(() => service.recordGame('draw'), /database down/);
});
