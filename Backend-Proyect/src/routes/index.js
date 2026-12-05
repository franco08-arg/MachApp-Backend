const express = require("express");

const router = express.Router();

router.use("/auth", require("./auth.routes"));
router.use("/", require("./general.routes"));
router.use("/usuarios", require("./usuarios.routes"));
router.use("/tokens-verificacion", require("./tokens.routes"));
router.use("/interacciones", require("./interacciones.routes"));
router.use("/matches", require("./matches.routes"));
router.use("/mensajes", require("./mensajes.routes"));

module.exports = router;
