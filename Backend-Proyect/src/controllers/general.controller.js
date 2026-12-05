function saludo(req, res) {
  res.json({ mensaje: "Hola desde mi API" });
}

function yo(req, res) {
  res.json({
    nombre: "Ardey",
    carrera: "Ingeniería de Software",
  });
}

function edad(req, res) {
  const anioActual = new Date().getFullYear();
  const anio = Number(req.params.anio);

  if (!Number.isInteger(anio) || anio < 1900 || anio > anioActual) {
    return res.status(400).json({ error: "El año de nacimiento debe ser un número válido" });
  }

  res.json({ anio, edad: anioActual - anio });
}

function estado(req, res) {
  res.json({
    ok: true,
    estado: "activo",
    uptimeSegundos: Math.floor(process.uptime()),
  });
}

module.exports = { saludo, yo, edad, estado };
