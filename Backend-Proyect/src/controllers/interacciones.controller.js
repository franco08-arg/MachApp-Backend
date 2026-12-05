const prisma = require("../config/prisma");

async function listar(req, res) {
  const interacciones = await prisma.interaction.findMany({
    orderBy: { id: "asc" },
  });

  res.json(interacciones);
}

async function obtener(req, res) {
  const id = Number(req.params.id);

  const interaccion = await prisma.interaction.findUnique({ where: { id } });

  if (!interaccion) {
    return res.status(404).json({ error: "Interacción no encontrada" });
  }

  res.json(interaccion);
}

async function crear(req, res) {
  const interaccion = await prisma.interaction.create({ data: req.body });

  res.status(201).json(interaccion);
}

async function actualizar(req, res) {
  const id = Number(req.params.id);

  const interaccion = await prisma.interaction.update({
    where: { id },
    data: req.body,
  });

  res.json(interaccion);
}

async function eliminar(req, res) {
  const id = Number(req.params.id);

  await prisma.interaction.delete({ where: { id } });

  res.status(204).end();
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
