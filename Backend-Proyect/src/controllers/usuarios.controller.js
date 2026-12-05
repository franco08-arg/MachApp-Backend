const prisma = require("../config/prisma");
const { hashPassword } = require("../lib/password");

const usuarioPublico = {
  id: true,
  nombres: true,
  apellidos: true,
  dni: true,
  fecha_nacimiento: true,
  email: true,
  role: true,
  terms_accepted_at: true,
  created_at: true,
  email_verified: true,
};

async function listar(req, res) {
  const usuarios = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: usuarioPublico,
  });

  res.json(usuarios);
}

async function obtener(req, res) {
  const id = Number(req.params.id);

  const usuario = await prisma.user.findUnique({
    where: { id },
    select: usuarioPublico,
  });

  if (!usuario) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  res.json(usuario);
}

async function crear(req, res) {
  const { password, terms_accepted_at, ...datos } = req.body;

  const usuario = await prisma.user.create({
    data: {
      ...datos,
      email: typeof datos.email === "string" ? datos.email.toLowerCase() : datos.email,
      password_hash: password ? await hashPassword(password) : datos.password_hash,
      terms_accepted_at: terms_accepted_at ?? new Date(),
    },
    select: usuarioPublico,
  });

  res.status(201).json(usuario);
}

async function actualizar(req, res) {
  const id = Number(req.params.id);
  const { password, ...datos } = req.body;

  const usuario = await prisma.user.update({
    where: { id },
    data: {
      ...datos,
      ...(typeof datos.email === "string" ? { email: datos.email.toLowerCase() } : {}),
      ...(password ? { password_hash: await hashPassword(password) } : {}),
    },
    select: usuarioPublico,
  });

  res.json(usuario);
}

async function eliminar(req, res) {
  const id = Number(req.params.id);

  await prisma.user.delete({ where: { id } });

  res.status(204).end();
}

module.exports = {
  usuarioPublico,
  listar,
  obtener,
  crear,
  actualizar,
  eliminar,
};
