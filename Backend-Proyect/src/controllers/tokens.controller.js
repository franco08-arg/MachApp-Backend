const prisma = require("../config/prisma");

async function listar(req, res) {
  const tokens = await prisma.emailVerificationToken.findMany({
    orderBy: { id: "asc" },
  });

  res.json(tokens);
}

async function obtener(req, res) {
  const id = Number(req.params.id);

  const token = await prisma.emailVerificationToken.findUnique({ where: { id } });

  if (!token) {
    return res.status(404).json({ error: "Token de verificación no encontrado" });
  }

  res.json(token);
}

async function crear(req, res) {
  const token = await prisma.emailVerificationToken.create({ data: req.body });

  res.status(201).json(token);
}

async function actualizar(req, res) {
  const id = Number(req.params.id);

  const token = await prisma.emailVerificationToken.update({
    where: { id },
    data: req.body,
  });

  res.json(token);
}

async function eliminar(req, res) {
  const id = Number(req.params.id);

  await prisma.emailVerificationToken.delete({ where: { id } });

  res.status(204).end();
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
