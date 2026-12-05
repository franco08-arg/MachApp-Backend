const prisma = require("../config/prisma");

// Guarda siempre el id menor en user1_id para no repetir la misma pareja.
function ordenarPareja(datos) {
  if (datos.user1_id === undefined || datos.user2_id === undefined) return datos;

  return {
    ...datos,
    user1_id: Math.min(datos.user1_id, datos.user2_id),
    user2_id: Math.max(datos.user1_id, datos.user2_id),
  };
}

async function listar(req, res) {
  const matches = await prisma.match.findMany({
    orderBy: { id: "asc" },
  });

  res.json(matches);
}

async function obtener(req, res) {
  const id = Number(req.params.id);

  const match = await prisma.match.findUnique({ where: { id } });

  if (!match) {
    return res.status(404).json({ error: "Match no encontrado" });
  }

  res.json(match);
}

async function crear(req, res) {
  const match = await prisma.match.create({ data: ordenarPareja(req.body) });

  res.status(201).json(match);
}

async function actualizar(req, res) {
  const id = Number(req.params.id);

  const match = await prisma.match.update({
    where: { id },
    data: ordenarPareja(req.body),
  });

  res.json(match);
}

async function eliminar(req, res) {
  const id = Number(req.params.id);

  await prisma.match.delete({ where: { id } });

  res.status(204).end();
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
