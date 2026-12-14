const crypto = require('crypto');

/**
 * Generates a unique registration code like EVT-2026-84A2.
 * The year is taken from the current date so it stays accurate.
 */
function generateRegCode() {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `EVT-${year}-${random}`;
}

module.exports = generateRegCode;
