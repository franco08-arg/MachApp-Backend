// ============================================================
// Middleware de permisos por rol.
// Se usa SIEMPRE despues de requireAuth, que es quien deja
// req.user = { id, role, email } a partir del JWT.
//
// Matriz de permisos del recurso principal (mensajes):
//   GET    /api/mensajes       -> publico
//   POST   /api/mensajes       -> user, admin
//   PUT    /api/mensajes/:id   -> admin
//   PATCH  /api/mensajes/:id   -> admin
//   DELETE /api/mensajes/:id   -> admin
// ============================================================
function permitir(...roles) {
  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: "Token de autenticación requerido" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "No tienes permisos para esta acción" });
    }

    next();
  };
}

module.exports = { permitir };
