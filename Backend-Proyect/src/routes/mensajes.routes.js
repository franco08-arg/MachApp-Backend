const express = require("express");
const controller = require("../controllers/mensajes.controller");
const { validarMensaje, validarMensajeParcial, validarIdParam } = require("../middlewares/validar");

// ============================================================
// PASO 3 (rutas del nuevo recurso "mensajes", CRUD completo):
// POST/PUT validan con el schema Zod completo (validarMensaje)
// y PATCH con el schema parcial (validarMensajeParcial).
// ============================================================
const router = express.Router();

router.get("/", controller.listar); // PASO 4: GET con include (match + sender)
router.get("/:id", validarIdParam, controller.obtener); // PASO 4: GET con include
router.post("/", validarMensaje, controller.crear); // PASO 5: si match_id no existe -> 400 (ver controlador)
router.put("/:id", validarIdParam, validarMensaje, controller.actualizar);
router.patch("/:id", validarIdParam, validarMensajeParcial, controller.actualizar);
router.delete("/:id", validarIdParam, controller.eliminar);

module.exports = router;
