const express = require("express");
const controller = require("../controllers/interacciones.controller");
const { validarInteraccion, validarIdParam } = require("../middlewares/validar");

const router = express.Router();

router.get("/", controller.listar);
router.get("/:id", validarIdParam, controller.obtener);
router.post("/", validarInteraccion, controller.crear);
router.put("/:id", validarIdParam, validarInteraccion, controller.actualizar);
router.patch("/:id", validarIdParam, controller.actualizar);
router.delete("/:id", validarIdParam, controller.eliminar);

module.exports = router;
