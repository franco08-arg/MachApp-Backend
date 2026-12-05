const express = require("express");
const controller = require("../controllers/usuarios.controller");
const { validarUsuario, validarIdParam } = require("../middlewares/validar");

const router = express.Router();

router.get("/", controller.listar);
router.get("/:id", validarIdParam, controller.obtener);
router.post("/", validarUsuario, controller.crear);
router.put("/:id", validarIdParam, validarUsuario, controller.actualizar);
router.patch("/:id", validarIdParam, controller.actualizar);
router.delete("/:id", validarIdParam, controller.eliminar);

module.exports = router;
