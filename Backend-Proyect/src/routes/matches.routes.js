const express = require("express");
const controller = require("../controllers/matches.controller");
const { validarMatch, validarIdParam } = require("../middlewares/validar");

const router = express.Router();

router.get("/", controller.listar);
router.get("/:id", validarIdParam, controller.obtener);
router.post("/", validarMatch, controller.crear);
router.put("/:id", validarIdParam, validarMatch, controller.actualizar);
router.patch("/:id", validarIdParam, controller.actualizar);
router.delete("/:id", validarIdParam, controller.eliminar);

module.exports = router;
