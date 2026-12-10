function notFound(req, res) {
  res.status(404).json({ error: "Ruta no encontrada" });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // JSON mal formado en el cuerpo.
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo de la petición no es un JSON válido" });
  }

  // Datos que no cumplen el schema de Prisma.
  if (err.name === "PrismaClientValidationError") {
    return res.status(400).json({ error: "Datos inválidos" });
  }

  // Errores conocidos de Prisma.
  switch (err.code) {
    case "P2002": // valor único duplicado
      return res.status(409).json({
        error: "Ya existe un registro con esos valores únicos",
        campos: err.meta?.target,
      });
    case "P2003": // llave foránea inexistente
      // <<<<< PASO 5 (red de seguridad): id relacionado que no existe -> 400.
      // El chequeo principal y explicito esta en mensajes.controller.js
      // (buscarErrorPorIdInexistente en crear/actualizar).
      return res.status(400).json({ error: "Una de las referencias indicadas no existe" });
    case "P2025": // registro no encontrado
      return res.status(404).json({ error: "Recurso no encontrado" });
    default:
      console.error(err);
      return res.status(500).json({ error: "Error interno del servidor" });
  }
}

module.exports = { notFound, errorHandler };
