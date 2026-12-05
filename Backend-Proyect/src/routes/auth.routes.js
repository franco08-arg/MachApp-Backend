const express = require("express");
const controller = require("../controllers/auth.controller");
const { requireAuth } = require("../middlewares/auth");
const {
  validarRegistro,
  validarLogin,
  validarVerificacion,
  validarReenvio,
} = require("../middlewares/validar");

const router = express.Router();

router.post("/registro", validarRegistro, controller.registro);
router.post("/login", validarLogin, controller.login);
router.get("/perfil", requireAuth, controller.perfil);
router.post("/verificar-email", validarVerificacion, controller.verificarEmail);
router.post("/reenviar-verificacion", validarReenvio, controller.reenviarVerificacion);

module.exports = router;
