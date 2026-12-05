const prisma = require("../config/prisma");
const { hashPassword, verifyPassword } = require("../lib/password");
const { signToken } = require("../lib/jwt");
const { randomToken, hashToken } = require("../lib/token");
const { usuarioPublico } = require("./usuarios.controller");

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

async function crearTokenVerificacion(user_id) {
  const token = randomToken();

  await prisma.emailVerificationToken.create({
    data: {
      user_id,
      token_hash: hashToken(token),
      expires_at: new Date(Date.now() + TOKEN_TTL_MS),
    },
  });

  return token;
}

async function registro(req, res) {
  const {
    nombres,
    apellidos,
    dni,
    fecha_nacimiento,
    email,
    password,
    terms_accepted_at,
  } = req.body;

  const usuario = await prisma.user.create({
    data: {
      nombres,
      apellidos,
      dni,
      fecha_nacimiento: new Date(fecha_nacimiento),
      email: String(email).toLowerCase(),
      password_hash: await hashPassword(password),
      role: "user",
      terms_accepted_at: terms_accepted_at ? new Date(terms_accepted_at) : new Date(),
    },
    select: usuarioPublico,
  });

  const verification_token = await crearTokenVerificacion(usuario.id);

  res.status(201).json({
    usuario,
    token: signToken(usuario),
    verification_token,
  });
}

async function login(req, res) {
  const { email, password } = req.body;

  const usuario = await prisma.user.findUnique({
    where: { email: String(email).toLowerCase() },
    select: { ...usuarioPublico, password_hash: true },
  });

  if (!usuario) {
    return res.status(401).json({ error: "Credenciales inválidas" });
  }

  const valido = await verifyPassword(password, usuario.password_hash);
  if (!valido) {
    return res.status(401).json({ error: "Credenciales inválidas" });
  }

  const { password_hash, ...publico } = usuario;

  res.json({
    token: signToken(usuario),
    usuario: publico,
  });
}

async function perfil(req, res) {
  const usuario = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: usuarioPublico,
  });

  if (!usuario) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  res.json(usuario);
}

async function verificarEmail(req, res) {
  const { token } = req.body;

  const registroToken = await prisma.emailVerificationToken.findUnique({
    where: { token_hash: hashToken(token) },
  });

  if (!registroToken) {
    return res.status(404).json({ error: "Token de verificación no válido" });
  }

  if (registroToken.used_at) {
    return res.status(409).json({ error: "El token ya fue utilizado" });
  }

  if (registroToken.expires_at < new Date()) {
    return res.status(400).json({ error: "El token expiró" });
  }

  await prisma.$transaction([
    prisma.emailVerificationToken.update({
      where: { id: registroToken.id },
      data: { used_at: new Date() },
    }),
    prisma.user.update({
      where: { id: registroToken.user_id },
      data: { email_verified: true },
    }),
  ]);

  res.json({ mensaje: "Correo verificado correctamente" });
}

async function reenviarVerificacion(req, res) {
  const { email } = req.body;

  const usuario = await prisma.user.findUnique({
    where: { email: String(email).toLowerCase() },
  });

  if (!usuario) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  if (usuario.email_verified) {
    return res.status(409).json({ error: "El correo ya está verificado" });
  }

  const verification_token = await crearTokenVerificacion(usuario.id);

  res.status(201).json({
    mensaje: "Token de verificación generado",
    verification_token,
  });
}

module.exports = {
  registro,
  login,
  perfil,
  verificarEmail,
  reenviarVerificacion,
};
