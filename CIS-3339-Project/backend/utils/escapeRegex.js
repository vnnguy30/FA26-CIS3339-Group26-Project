// Turns user text into a safe search pattern.
// Special characters like ( [ * are treated as normal text,
// so bad input can't crash the search or slow down the server.
function escapeRegex(text) {
  return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = escapeRegex;