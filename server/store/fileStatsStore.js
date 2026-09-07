const fs = require('fs/promises');
const path = require('path');

/**
 * A StatsStore backed by a JSON file.
 *
 * The StatsStore contract is deliberately two methods:
 *
 *     read()           -> Promise<Stats>
 *     increment(field) -> Promise<Stats>   // the updated totals
 *
 * where Stats is { humanWins, robotWins, draws }. Moving to Mongo, Redis or
 * Postgres later means writing another module with those two methods and
 * changing the one line in server.js that builds the store. Nothing else in the
 * codebase knows where the numbers live.
 */

const ZERO = Object.freeze({ humanWins: 0, robotWins: 0, draws: 0 });

/** @param {string} filePath absolute path to the JSON file holding the totals */
function createFileStatsStore(filePath) {
  /**
   * Reads and writes are serialised through this chain. Node handles requests
   * concurrently, so two games finishing at once would otherwise both read the
   * old totals and write back the same number, losing a game.
   */
  let queue = Promise.resolve();

  async function read() {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      // Spread over ZERO so a hand-edited or partial file still yields a
      // complete, numeric Stats object.
      return { ...ZERO, ...JSON.parse(raw) };
    } catch (error) {
      if (error.code === 'ENOENT') return { ...ZERO };
      throw error;
    }
  }

  async function write(stats) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    // Write-then-rename so a crash mid-write can never leave a truncated file:
    // rename is atomic, so readers see either the old totals or the new ones.
    const temp = `${filePath}.tmp`;
    await fs.writeFile(temp, `${JSON.stringify(stats, null, 2)}\n`, 'utf8');
    await fs.rename(temp, filePath);
  }

  function increment(field) {
    const task = async () => {
      const current = await read();
      const next = { ...current, [field]: current[field] + 1 };
      await write(next);
      return next;
    };

    // Run after whatever is in flight, regardless of whether it succeeded...
    const settled = queue.then(task, task);
    // ...but don't let this call's failure poison the queue for the next one.
    queue = settled.catch(() => {});
    return settled;
  }

  return { name: `json file (${filePath})`, read, increment };
}

module.exports = { createFileStatsStore, ZERO };
