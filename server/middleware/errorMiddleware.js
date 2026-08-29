/** Turns an unmatched route into a JSON 404 rather than Express's HTML page. */
function notFound(req, res) {
  res.status(404).json({ error: `Not found: ${req.method} ${req.originalUrl}` });
}

/**
 * The last stop for anything passed to next(err).
 *
 * Express identifies error handlers by arity, so `next` must stay in the
 * signature even though it is unused.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong.' });
}

module.exports = { notFound, errorHandler };
