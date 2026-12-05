const express = require("express");
const controller = require("../controllers/tokens.controller");
const { validarTokenVerificacion, validarIdParam } = require("../middlewares/validar");

const router = express.Router();

router.get("/", controller.listar);
router.get("/:id", validarIdParam, controller.obtener);
router.post("/", validarTokenVerificacion, controller.crear);
router.put("/:id", validarIdParam, validarTokenVerificacion, controller.actualizar);
router.patch("/:id", validarIdParam, controller.actualizar);
router.delete("/:id", validarIdParam, controller.eliminar);

module.exports = router;
