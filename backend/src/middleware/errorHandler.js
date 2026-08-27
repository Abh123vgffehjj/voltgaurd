// Catches any error that falls through the routes/controllers above and
// turns it into a clean JSON response instead of crashing the server
// or leaking a raw stack trace to the client.
function errorHandler(err, req, res, next) {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong on the server." });
}

// Catches requests to routes that don't exist.
function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

module.exports = { errorHandler, notFound };
