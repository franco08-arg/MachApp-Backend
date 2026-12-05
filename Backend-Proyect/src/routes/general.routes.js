const express = require("express");
const controller = require("../controllers/general.controller");

const router = express.Router();

router.get("/saludo", controller.saludo);
router.get("/yo", controller.yo);
router.get("/edad/:anio", controller.edad);
router.get("/estado", controller.estado);

module.exports = router;
