const { randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");
const bcrypt = require("bcryptjs");

const RONDAS = 10;

async function hashPassword(password) {
  return bcrypt.hash(password, RONDAS);
}

function hashPasswordSync(password) {
  return bcrypt.hashSync(password, RONDAS);
}

function verificarScrypt(password, hash) {
  const [, salt, esperado] = hash.split("$");

  if (!salt || !esperado) return false;

  const calculado = scryptSync(password, salt, 64).toString("hex");
  const a = Buffer.from(calculado, "hex");
  const b = Buffer.from(esperado, "hex");

  if (a.length !== b.length) return false;

  return timingSafeEqual(a, b);
}

async function verifyPassword(password, hash) {
  if (typeof password !== "string" || typeof hash !== "string") return false;

  // Compatibilidad con hashes antiguos generados con scrypt.
  if (hash.startsWith("scrypt$")) {
    return verificarScrypt(password, hash);
  }

  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

module.exports = { hashPassword, hashPasswordSync, verifyPassword };
