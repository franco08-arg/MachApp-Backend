const { verifyToken } = require("../lib/jwt");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [esquema, token] = header.split(" ");

  if (esquema !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token de autenticación requerido" });
  }

  try {
    const payload = verifyToken(token);

    req.user = {
      id: Number(payload.sub),
      role: payload.role,
      email: payload.email,
    };

    next();
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "No tienes permisos para esta acción" });
    }

    next();
  };
}

module.exports = { requireAuth, requireRole };
