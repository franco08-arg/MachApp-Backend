const express = require("express");
const controller = require("../controllers/mensajes.controller");
const { requireAuth } = require("../middlewares/auth");
const { permitir } = require("../middlewares/permitir");
const { validarMensaje, validarMensajeParcial, validarIdParam } = require("../middlewares/validar");

// ============================================================
// PASO 3 (rutas del nuevo recurso "mensajes", CRUD completo):
// Las escrituras (POST/PUT/PATCH/DELETE) exigen JWT con
// requireAuth ANTES de validar el cuerpo: sin token -> 401,
// con token pero datos invalidos -> 400 (Zod).
// PUT/PATCH/DELETE ademas exigen rol admin: user -> 403.
// ============================================================
const router = express.Router();

router.get("/", controller.listar); // PASO 4: GET con include (match + sender)
router.get("/:id", validarIdParam, controller.obtener); // PASO 4: GET con include
router.post("/", requireAuth, validarMensaje, controller.crear); // PASO 5: si match_id no existe -> 400 (ver controlador)
router.put("/:id", requireAuth, permitir("admin"), validarIdParam, validarMensaje, controller.actualizar);
router.patch("/:id", requireAuth, permitir("admin"), validarIdParam, validarMensajeParcial, controller.actualizar);
router.delete("/:id", requireAuth, permitir("admin"), validarIdParam, controller.eliminar);

module.exports = router;
