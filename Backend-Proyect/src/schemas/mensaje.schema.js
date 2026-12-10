const { z } = require("zod");

// ============================================================
// PASO 3 (schema de Zod): ESTE archivo es el schema del nuevo
// recurso "Message" (lado N de la relacion 1:N con Match).
// Lo usa src/middlewares/validar.js en las rutas de
// src/routes/mensajes.routes.js (POST, PUT y PATCH).
// ============================================================
const crearMensajeSchema = z.object({
  match_id: z.number().int().positive(),  // FK -> match (debe existir, si no -> 400 P2003)
  sender_id: z.number().int().positive(), // FK -> user
  content: z.string().trim().min(1),
});

const actualizarMensajeSchema = crearMensajeSchema.partial();

module.exports = { crearMensajeSchema, actualizarMensajeSchema };
