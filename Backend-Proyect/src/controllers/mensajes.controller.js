const prisma = require("../config/prisma");
const { usuarioPublico } = require("./usuarios.controller");

// ============================================================
// LA RELACION DE MI PROYECTO (guia: Categoria 1 -> Producto N):
//   PASO 1: Match (1) tiene muchos Message (N).
//           Match = "Categoria" / Message = "Producto".
//   PASO 2: modelos en prisma/schema.prisma (Match y Message)
//           + migracion en prisma/migrations/
//           (20261119153517_init y 20261120120000_add_constraints_and_indexes).
//   PASO 3: CRUD aqui + rutas en src/routes/mensajes.routes.js
//           + schema Zod en src/schemas/mensaje.schema.js.
//   PASO 4: GET con include mas abajo (listar y obtener).
//   PASO 5: chequeo explicito del 400 en crear/actualizar,
//           marcado con "<<<<< PASO 5" en este mismo archivo.
// ============================================================

// RELACION 1:N (uno a muchos): un Match tiene muchos Message.
// Lado 1 (Match): messages Message[]        -> prisma/schema.prisma (model Match)
// Lado N (Message): match_id + match @relation(...) -> prisma/schema.prisma (model Message)
// Tambien Message pertenece a un User (sender) = otra relacion N:1.

// ============================================================
// <<<<< PASO 5: PRUEBA DEL ID RELACIONADO QUE NO EXISTE -> 400
// Antes de crear/actualizar se busca el Match (y el User sender)
// indicado. Si no existe, el controlador responde 400 y NO se
// guarda nada. Ejemplo de prueba (match_id 999999 no existe):
//   POST /api/mensajes  { "match_id": 999999, "sender_id": 1, "content": "hola" }
//   -> 400 { "error": "El match con id 999999 no existe" }
// Como red de seguridad, si igual llegara un FK invalido a la BD,
// Prisma lanza P2003 y src/middlewares/error.js tambien da 400.
// ============================================================
async function buscarErrorPorIdInexistente({ match_id, sender_id }) {
  if (match_id !== undefined) {
    const match = await prisma.match.findUnique({ where: { id: match_id } });
    if (!match) return `El match con id ${match_id} no existe`;
  }

  if (sender_id !== undefined) {
    const sender = await prisma.user.findUnique({ where: { id: sender_id } });
    if (!sender) return `El usuario (sender) con id ${sender_id} no existe`;
  }

  return null;
}

async function listar(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limitSolicitado = Number.parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(1, limitSolicitado), 50);

  const where = {};

  if (req.query.match_id !== undefined && req.query.match_id !== "") {
    const match_id = Number(req.query.match_id);
    if (!Number.isInteger(match_id) || match_id < 1) {
      return res.status(400).json({ error: "match_id debe ser un número entero válido" });
    }
    where.match_id = match_id;
  }

  if (typeof req.query.content === "string" && req.query.content.trim() !== "") {
    where.content = { contains: req.query.content.trim(), mode: "insensitive" };
  }

  const mensajes = await prisma.message.findMany({
    where,
    orderBy: { created_at: "desc" },
    skip: (page - 1) * limit,
    take: limit,
    // PASO 4 (GET con include): trae los registros relacionados
    // (JOIN) en la misma respuesta: el match y el sender.
    include: {
      match: true, // N:1 -> el match al que pertenece el mensaje
      sender: { select: usuarioPublico }, // N:1 -> usuario que envio el mensaje (sin password_hash)
    },
  });

  res.json(mensajes);
}

async function obtener(req, res) {
  const id = Number(req.params.id);

  // PASO 4 (GET con include): trae el mensaje y sus registros relacionados
  const mensaje = await prisma.message.findUnique({
    where: { id },
    include: {
      match: true,
      sender: { select: usuarioPublico },
    },
  });

  if (!mensaje) {
    return res.status(404).json({ error: "Mensaje no encontrado" });
  }

  res.json(mensaje);
}

async function crear(req, res) {
  // El emisor se toma SIEMPRE del token (ya validado por requireAuth),
  // nunca del body, para que nadie envie mensajes a nombre de otro.
  const sender_id = req.user.id;
  const { match_id, content } = req.body;

  // <<<<< PASO 5: si el match_id (o el sender del token) no existe -> 400
  const errorRelacion = await buscarErrorPorIdInexistente({ match_id, sender_id });
  if (errorRelacion) {
    return res.status(400).json({ error: errorRelacion });
  }

  const mensaje = await prisma.message.create({
    data: { match_id, content, sender_id },
    include: { match: true, sender: { select: usuarioPublico } },
  });

  res.status(201).json(mensaje);
}

async function actualizar(req, res) {
  const id = Number(req.params.id);

  // <<<<< PASO 5 (tambien en PUT/PATCH): solo chequea los ids enviados
  const errorRelacion = await buscarErrorPorIdInexistente(req.body);
  if (errorRelacion) {
    return res.status(400).json({ error: errorRelacion });
  }

  const mensaje = await prisma.message.update({
    where: { id },
    data: req.body,
    include: { match: true, sender: { select: usuarioPublico } },
  });

  res.json(mensaje);
}

async function eliminar(req, res) {
  const id = Number(req.params.id);

  await prisma.message.delete({ where: { id } });

  res.status(204).end();
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
