const prisma = require("../config/prisma");
const { usuarioPublico } = require("./usuarios.controller");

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
    // PASO 4 (GET con include, lado 1): cada match trae sus
    // muchos Message (messages) y los 2 usuarios relacionados.
    include: {
      user1: { select: usuarioPublico },
      user2: { select: usuarioPublico },
      messages: true, // 1:N -> todos los mensajes de este match
    },
  });

  res.json(matches);
}

async function obtener(req, res) {
  const id = Number(req.params.id);

  // PASO 4 (GET con include): RELACION 1:N vista desde el lado 1:
  // un Match incluye sus muchos Message. El include trae los
  // registros relacionados (messages) junto con el match.
  // Ejemplo: GET /api/matches/1 -> { ...match, messages: [...] }
  const match = await prisma.match.findUnique({
    where: { id },
    include: {
      user1: { select: usuarioPublico }, // N:1
      user2: { select: usuarioPublico }, // N:1
      messages: true,                    // 1:N -> todos los mensajes de este match
    },
  });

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
