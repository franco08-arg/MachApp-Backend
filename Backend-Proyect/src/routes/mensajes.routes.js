const express = require("express");
const controller = require("../controllers/mensajes.controller");
const { validarMensaje, validarIdParam } = require("../middlewares/validar");

const router = express.Router();

router.get("/", controller.listar);
router.get("/:id", validarIdParam, controller.obtener);
router.post("/", validarMensaje, controller.crear);
router.put("/:id", validarIdParam, validarMensaje, controller.actualizar);
router.patch("/:id", validarIdParam, controller.actualizar);
router.delete("/:id", validarIdParam, controller.eliminar);

module.exports = router;
