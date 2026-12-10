const prisma = require("../config/prisma");
const { usuarioPublico } = require("./usuarios.controller");

// RELACION 1:N (uno a muchos): un Match tiene muchos Message.
// Lado 1 (Match): messages Message[]        -> prisma/schema.prisma (model Match)
// Lado N (Message): match_id + match @relation(...) -> prisma/schema.prisma (model Message)
// Tambien Message pertenece a un User (sender) = otra relacion N:1.

async function listar(req, res) {
  const mensajes = await prisma.message.findMany({
    orderBy: { created_at: "desc" },
    // include trae los registros relacionados (JOIN) en la misma respuesta
    include: {
      match: true, // N:1 -> el match al que pertenece el mensaje
      sender: { select: usuarioPublico }, // N:1 -> usuario que envio el mensaje (sin password_hash)
    },
  });

  res.json(mensajes);
}

async function obtener(req, res) {
  const id = Number(req.params.id);

  // GET con include: trae el mensaje y sus registros relacionados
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
  // Si match_id o sender_id no existe, Prisma lanza P2003 (FK inexistente)
  // y el errorHandler responde 400: "Una de las referencias indicadas no existe".
  const mensaje = await prisma.message.create({
    data: req.body,
    include: { match: true, sender: { select: usuarioPublico } },
  });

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
