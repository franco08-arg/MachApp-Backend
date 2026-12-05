const { randomBytes, createHash } = require("node:crypto");

function randomToken() {
  return randomBytes(32).toString("hex");
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

module.exports = { randomToken, hashToken };
