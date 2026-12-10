const { z } = require("zod");

// Schema de Zod para validar el recurso Message (lado N de la relacion 1:N con Match).
// Sirve como guia/referencia de la forma de los datos (el proyecto usa middlewares de validacion).
const crearMensajeSchema = z.object({
  match_id: z.number().int().positive(),  // FK -> match (debe existir, si no -> 400 P2003)
  sender_id: z.number().int().positive(), // FK -> user
  content: z.string().trim().min(1),
});

const actualizarMensajeSchema = crearMensajeSchema.partial();

module.exports = { crearMensajeSchema, actualizarMensajeSchema };
