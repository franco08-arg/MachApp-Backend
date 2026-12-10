const {
  crearMensajeSchema,
  actualizarMensajeSchema,
} = require("../schemas/mensaje.schema");

function validarRegistro(req, res, next) {
  const { nombres, apellidos, dni, fecha_nacimiento, email, password } = req.body;

  if (!nombres || !apellidos || !dni || !fecha_nacimiento || !email || !password) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
  }

  const nacimiento = new Date(fecha_nacimiento);
  if (Number.isNaN(nacimiento.getTime())) {
    return res.status(400).json({ error: "La fecha de nacimiento no es válida" });
  }

  next();
}

function validarLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña son obligatorios" });
  }

  next();
}

function validarVerificacion(req, res, next) {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: "El token es obligatorio" });
  }

  next();
}

function validarReenvio(req, res, next) {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "El email es obligatorio" });
  }

  next();
}

function validarIdParam(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "El id debe ser un número entero válido" });
  }

  next();
}

function validarUsuario(req, res, next) {
  const { nombres, apellidos, dni, fecha_nacimiento, email, password, password_hash } = req.body;

  if (!nombres || !apellidos || !dni || !fecha_nacimiento || !email || (!password && !password_hash)) {
    return res.status(400).json({ error: "Faltan campos obligatorios del usuario" });
  }

  if (typeof dni !== "string" || !/^\d{8}$/.test(dni)) {
    return res.status(400).json({ error: "El DNI debe tener 8 dígitos" });
  }

  if (Number.isNaN(new Date(fecha_nacimiento).getTime())) {
    return res.status(400).json({ error: "La fecha de nacimiento no es válida" });
  }

  next();
}

function validarTokenVerificacion(req, res, next) {
  const { user_id, token_hash, expires_at } = req.body;

  if (!user_id || !token_hash || !expires_at) {
    return res.status(400).json({ error: "Faltan campos obligatorios del token de verificación" });
  }

  if (!Number.isInteger(Number(user_id)) || Number(user_id) < 1) {
    return res.status(400).json({ error: "user_id debe ser un número entero válido" });
  }

  if (typeof token_hash !== "string" || token_hash.length !== 64) {
    return res.status(400).json({ error: "token_hash debe tener 64 caracteres" });
  }

  if (Number.isNaN(new Date(expires_at).getTime())) {
    return res.status(400).json({ error: "expires_at no es una fecha válida" });
  }

  next();
}

function validarInteraccion(req, res, next) {
  const { user_id, target_user_id, type } = req.body;
  const tiposPermitidos = ["like", "dislike", "superlike"];

  if (!user_id || !target_user_id || !type) {
    return res.status(400).json({ error: "Faltan campos obligatorios de la interacción" });
  }

  if (!Number.isInteger(Number(user_id)) || !Number.isInteger(Number(target_user_id))) {
    return res.status(400).json({ error: "user_id y target_user_id deben ser enteros" });
  }

  if (Number(user_id) === Number(target_user_id)) {
    return res.status(400).json({ error: "Un usuario no puede interactuar consigo mismo" });
  }

  if (!tiposPermitidos.includes(type)) {
    return res.status(400).json({ error: "type debe ser like, dislike o superlike" });
  }

  next();
}

function validarMatch(req, res, next) {
  const { user1_id, user2_id } = req.body;

  if (!user1_id || !user2_id) {
    return res.status(400).json({ error: "Faltan campos obligatorios del match" });
  }

  if (!Number.isInteger(Number(user1_id)) || !Number.isInteger(Number(user2_id))) {
    return res.status(400).json({ error: "user1_id y user2_id deben ser enteros" });
  }

  if (Number(user1_id) === Number(user2_id)) {
    return res.status(400).json({ error: "Un match no puede ser entre el mismo usuario" });
  }

  next();
}

// ============================================================
// PASO 3 (Zod aplicado): valida el cuerpo con el schema de
// src/schemas/mensaje.schema.js. Si no cumple -> 400.
// Si cumple, req.body queda SOLO con los campos del schema
// (match_id, sender_id, content ya validados por Zod).
// ============================================================
function validarConZod(schema) {
  return function (req, res, next) {
    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {
      return res.status(400).json({
        error: "Datos inválidos",
        detalles: resultado.error.issues.map((issue) => ({
          campo: issue.path.join("."),
          mensaje: issue.message,
        })),
      });
    }

    req.body = resultado.data;
    next();
  };
}

const validarMensaje = validarConZod(crearMensajeSchema); // POST y PUT (todos los campos)
const validarMensajeParcial = validarConZod(actualizarMensajeSchema); // PATCH (campos opcionales)

module.exports = {
  validarRegistro,
  validarLogin,
  validarVerificacion,
  validarReenvio,
  validarIdParam,
  validarUsuario,
  validarTokenVerificacion,
  validarInteraccion,
  validarMatch,
  validarMensaje,
  validarMensajeParcial,
};

