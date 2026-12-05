const prisma = require("../config/prisma");

async function listar(req, res) {
  const mensajes = await prisma.message.findMany({
    orderBy: { created_at: "desc" },
  });

  res.json(mensajes);
}

async function obtener(req, res) {
  const id = Number(req.params.id);

  const mensaje = await prisma.message.findUnique({ where: { id } });

  if (!mensaje) {
    return res.status(404).json({ error: "Mensaje no encontrado" });
  }

  res.json(mensaje);
}

async function crear(req, res) {
  const mensaje = await prisma.message.create({ data: req.body });

  res.status(201).json(mensaje);
}

async function actualizar(req, res) {
  const id = Number(req.params.id);

  const mensaje = await prisma.message.update({
    where: { id },
    data: req.body,
  });

  res.json(mensaje);
}

async function eliminar(req, res) {
  const id = Number(req.params.id);

  await prisma.message.delete({ where: { id } });

  res.status(204).end();
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
