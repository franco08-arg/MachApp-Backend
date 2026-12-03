// ============================================================
// API completa en un solo archivo
// Orden por recurso: GET, POST, PUT, PATCH y DELETE
// ============================================================

require("dotenv").config();

const express = require("express");
const swaggerUi = require("swagger-ui-express");
const { randomBytes, scryptSync } = require("node:crypto");
const { PrismaClient } = require("./generated/prisma");
const { PrismaNeon } = require("@prisma/adapter-neon");

// ------------------------------------------------------------
// Base de datos
// ------------------------------------------------------------

if (!process.env.DATABASE_URL) {
  throw new Error("Falta la variable de entorno DATABASE_URL");
}

const prisma = new PrismaClient({
  adapter: new PrismaNeon({
    connectionString: process.env.DATABASE_URL,
  }),
});

// ------------------------------------------------------------
// Servidor
// ------------------------------------------------------------

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ============================================================
// DOCUMENTACIÓN SWAGGER
// ============================================================

const openapi = {
  openapi: "3.0.3",
  info: {
    title: "Mi primera API en express",
    version: "1.0.0",
    description: "Backend Developer Web",
  },
  tags: [
    { name: "General" },
    { name: "Usuarios" },
    { name: "Tokens de verificación" },
    { name: "Interacciones" },
    { name: "Matches" },
    { name: "Mensajes" },
  ],
  paths: {
    "/api/saludo": {
      get: {
        tags: ["General"],
        summary: "Devuelve un saludo",
        responses: {
          200: {
            description: "Saludo devuelto correctamente",
            content: {
              "application/json": {
                example: { mensaje: "Hola desde mi API" },
              },
            },
          },
        },
      },
    },
    "/api/yo": {
      get: {
        tags: ["General"],
        summary: "Devuelve datos personales",
        responses: {
          200: {
            description: "Datos personales",
            content: {
              "application/json": {
                example: { nombre: "Ardey", carrera: "Ingeniería de Software" },
              },
            },
          },
        },
      },
    },
    "/api/edad/{anio}": {
      get: {
        tags: ["General"],
        summary: "Calcula la edad a partir del año de nacimiento",
        parameters: [
          {
            name: "anio",
            in: "path",
            required: true,
            description: "Año de nacimiento (entre 1900 y el año actual)",
            schema: { type: "integer", minimum: 1900 },
          },
        ],
        responses: {
          200: {
            description: "Edad calculada",
            content: {
              "application/json": {
                example: { anio: 2000, edad: 26 },
              },
            },
          },
          400: {
            description: "Año de nacimiento inválido",
            content: {
              "application/json": {
                example: { error: "El año de nacimiento debe ser un número válido" },
              },
            },
          },
        },
      },
    },
    "/api/estado": {
      get: {
        tags: ["General"],
        summary: "Devuelve el estado del servidor",
        responses: {
          200: {
            description: "Servidor activo",
            content: {
              "application/json": {
                example: { ok: true, estado: "activo", uptimeSegundos: 120 },
              },
            },
          },
        },
      },
    },
  },
};

const parametroId = {
  name: "id",
  in: "path",
  required: true,
  description: "Identificador del registro",
  schema: { type: "integer", minimum: 1 },
};

const cuerpoJson = (ejemplo) => ({
  required: true,
  content: { "application/json": { example: ejemplo } },
});

const respuestaJson = (descripcion, ejemplo) => ({
  description: descripcion,
  content: { "application/json": { example: ejemplo } },
});

function documentarCrud({ ruta, etiqueta, crear, actualizar, respuesta }) {
  const conId = `${ruta}/{id}`;

  const operacionActualizar = (metodo) => ({
    tags: [etiqueta],
    summary: `${metodo} · actualizar ${etiqueta.toLowerCase()} (update)`,
    parameters: [parametroId],
    requestBody: cuerpoJson(actualizar),
    responses: {
      200: respuestaJson("Registro actualizado", respuesta),
      400: { description: "Datos inválidos" },
      404: { description: "Registro no encontrado" },
      409: { description: "Valor único duplicado" },
    },
  });

  openapi.paths[ruta] = {
    get: {
      tags: [etiqueta],
      summary: `Listar ${etiqueta.toLowerCase()} (findMany)`,
      responses: {
        200: respuestaJson("Listado de registros", [respuesta]),
      },
    },
    post: {
      tags: [etiqueta],
      summary: `Crear ${etiqueta.toLowerCase()} (create)`,
      requestBody: cuerpoJson(crear),
      responses: {
        201: respuestaJson("Registro creado", respuesta),
        400: { description: "Datos inválidos" },
        409: { description: "Valor único duplicado" },
      },
    },
  };

  openapi.paths[conId] = {
    get: {
      tags: [etiqueta],
      summary: `Obtener ${etiqueta.toLowerCase()} por id (findUnique)`,
      parameters: [parametroId],
      responses: {
        200: respuestaJson("Registro encontrado", respuesta),
        404: { description: "Registro no encontrado" },
      },
    },
    put: operacionActualizar("PUT"),
    patch: operacionActualizar("PATCH"),
    delete: {
      tags: [etiqueta],
      summary: `Eliminar ${etiqueta.toLowerCase()} (delete)`,
      parameters: [parametroId],
      responses: {
        204: { description: "Eliminado correctamente (sin contenido)" },
        404: { description: "Registro no encontrado" },
      },
    },
  };
}

const recursos = [
  {
    ruta: "/api/usuarios",
    etiqueta: "Usuarios",
    crear: {
      nombres: "Ana Lucía",
      apellidos: "Quispe Rojas",
      dni: "71234561",
      fecha_nacimiento: "1999-05-14",
      email: "ana.quispe@ejemplo.com",
      password: "secreto123",
    },
    actualizar: { nombres: "Ana María", email: "ana.maria@ejemplo.com" },
    respuesta: {
      id: 1,
      nombres: "Ana Lucía",
      apellidos: "Quispe Rojas",
      dni: "71234561",
      fecha_nacimiento: "1999-05-14T00:00:00.000Z",
      email: "ana.quispe@ejemplo.com",
      role: "user",
      terms_accepted_at: "2026-11-19T09:00:00.000Z",
      created_at: "2026-11-19T09:00:00.000Z",
      email_verified: false,
    },
  },
  {
    ruta: "/api/tokens-verificacion",
    etiqueta: "Tokens de verificación",
    crear: {
      user_id: 1,
      token_hash: "a".repeat(64),
      expires_at: "2027-11-19T09:00:00Z",
      used_at: null,
    },
    actualizar: { used_at: "2026-11-19T10:00:00Z" },
    respuesta: {
      id: 1,
      created_at: "2026-11-19T09:00:00.000Z",
      expires_at: "2027-11-19T09:00:00.000Z",
      token_hash: "a".repeat(64),
      used_at: null,
      user_id: 1,
    },
  },
  {
    ruta: "/api/interacciones",
    etiqueta: "Interacciones",
    crear: { user_id: 1, target_user_id: 2, type: "like" },
    actualizar: { type: "superlike" },
    respuesta: {
      id: 1,
      user_id: 1,
      target_user_id: 2,
      type: "like",
      created_at: "2026-11-19T09:00:00.000Z",
    },
  },
  {
    ruta: "/api/matches",
    etiqueta: "Matches",
    crear: { user1_id: 1, user2_id: 2, seen: false },
    actualizar: { seen: true },
    respuesta: {
      id: 1,
      user1_id: 1,
      user2_id: 2,
      seen: false,
      created_at: "2026-11-19T09:00:00.000Z",
    },
  },
  {
    ruta: "/api/mensajes",
    etiqueta: "Mensajes",
    crear: { match_id: 1, sender_id: 1, content: "¡Hola!" },
    actualizar: { content: "¡Hola! ¿Cómo estás?" },
    respuesta: {
      id: 1,
      match_id: 1,
      sender_id: 1,
      content: "¡Hola!",
      created_at: "2026-11-19T09:00:00.000Z",
    },
  },
];

for (const recurso of recursos) documentarCrud(recurso);

// Evita que el navegador guarde una versión vieja de Swagger.
app.use("/api-docs", (req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  next();
});

// Orden fijo de etiquetas y métodos en Swagger.
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    swaggerOptions: {
      tagsSorter: (a, b) => {
        const orden = [
          "General",
          "Usuarios",
          "Tokens de verificación",
          "Interacciones",
          "Matches",
          "Mensajes",
        ];
        return orden.indexOf(a) - orden.indexOf(b);
      },
      operationsSorter: (a, b) => {
        const orden = ["get", "post", "put", "patch", "delete"];
        const diferencia = orden.indexOf(a.get("method")) - orden.indexOf(b.get("method"));

        if (diferencia !== 0) return diferencia;
        return a.get("path").localeCompare(b.get("path"));
      },
    },
  })
);

// ============================================================
// RUTAS GENERALES
// ============================================================

app.get("/", (req, res) => {
  res.redirect("/api-docs");
});

app.get("/api/saludo", (req, res) => {
  res.json({ mensaje: "Hola desde mi API" });
});

app.get("/api/yo", (req, res) => {
  res.json({
    nombre: "Ardey",
    carrera: "Ingeniería de Software",
  });
});

app.get("/api/edad/:anio", (req, res) => {
  const anioActual = new Date().getFullYear();
  const anio = Number(req.params.anio);

  if (!Number.isInteger(anio) || anio < 1900 || anio > anioActual) {
    return res.status(400).json({ error: "El año de nacimiento debe ser un número válido" });
  }

  res.json({ anio, edad: anioActual - anio });
});

app.get("/api/estado", (req, res) => {
  res.json({
    ok: true,
    estado: "activo",
    uptimeSegundos: Math.floor(process.uptime()),
  });
});

// ============================================================
// USUARIOS
// ============================================================

const usuarioPublico = {
  id: true,
  nombres: true,
  apellidos: true,
  dni: true,
  fecha_nacimiento: true,
  email: true,
  role: true,
  terms_accepted_at: true,
  created_at: true,
  email_verified: true,
};

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

// GET /api/usuarios
app.get("/api/usuarios", async (req, res) => {
  const usuarios = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: usuarioPublico,
  });

  res.json(usuarios);
});

// GET /api/usuarios/:id
app.get("/api/usuarios/:id", async (req, res) => {
  const id = Number(req.params.id);

  const usuario = await prisma.user.findUnique({
    where: { id },
    select: usuarioPublico,
  });

  if (!usuario) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }

  res.json(usuario);
});

// POST /api/usuarios
app.post("/api/usuarios", async (req, res) => {
  const { password, terms_accepted_at, ...datos } = req.body;

  const usuario = await prisma.user.create({
    data: {
      ...datos,
      email: typeof datos.email === "string" ? datos.email.toLowerCase() : datos.email,
      password_hash: password ? hashPassword(password) : datos.password_hash,
      terms_accepted_at: terms_accepted_at ?? new Date(),
    },
    select: usuarioPublico,
  });

  res.status(201).json(usuario);
});

// PUT /api/usuarios/:id
app.put("/api/usuarios/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { password, ...datos } = req.body;

  const usuario = await prisma.user.update({
    where: { id },
    data: {
      ...datos,
      ...(typeof datos.email === "string" ? { email: datos.email.toLowerCase() } : {}),
      ...(password ? { password_hash: hashPassword(password) } : {}),
    },
    select: usuarioPublico,
  });

  res.json(usuario);
});

// PATCH /api/usuarios/:id
app.patch("/api/usuarios/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { password, ...datos } = req.body;

  const usuario = await prisma.user.update({
    where: { id },
    data: {
      ...datos,
      ...(typeof datos.email === "string" ? { email: datos.email.toLowerCase() } : {}),
      ...(password ? { password_hash: hashPassword(password) } : {}),
    },
    select: usuarioPublico,
  });

  res.json(usuario);
});

// DELETE /api/usuarios/:id
app.delete("/api/usuarios/:id", async (req, res) => {
  const id = Number(req.params.id);

  await prisma.user.delete({ where: { id } });

  res.status(204).end();
});

// ============================================================
// TOKENS DE VERIFICACIÓN
// ============================================================

// GET /api/tokens-verificacion
app.get("/api/tokens-verificacion", async (req, res) => {
  const tokens = await prisma.emailVerificationToken.findMany({
    orderBy: { id: "asc" },
  });

  res.json(tokens);
});

// GET /api/tokens-verificacion/:id
app.get("/api/tokens-verificacion/:id", async (req, res) => {
  const id = Number(req.params.id);

  const token = await prisma.emailVerificationToken.findUnique({ where: { id } });

  if (!token) {
    return res.status(404).json({ error: "Token de verificación no encontrado" });
  }

  res.json(token);
});

// POST /api/tokens-verificacion
app.post("/api/tokens-verificacion", async (req, res) => {
  const token = await prisma.emailVerificationToken.create({ data: req.body });

  res.status(201).json(token);
});

// PUT /api/tokens-verificacion/:id
app.put("/api/tokens-verificacion/:id", async (req, res) => {
  const id = Number(req.params.id);

  const token = await prisma.emailVerificationToken.update({
    where: { id },
    data: req.body,
  });

  res.json(token);
});

// PATCH /api/tokens-verificacion/:id
app.patch("/api/tokens-verificacion/:id", async (req, res) => {
  const id = Number(req.params.id);

  const token = await prisma.emailVerificationToken.update({
    where: { id },
    data: req.body,
  });

  res.json(token);
});

// DELETE /api/tokens-verificacion/:id
app.delete("/api/tokens-verificacion/:id", async (req, res) => {
  const id = Number(req.params.id);

  await prisma.emailVerificationToken.delete({ where: { id } });

  res.status(204).end();
});

// ============================================================
// INTERACCIONES
// ============================================================

// GET /api/interacciones
app.get("/api/interacciones", async (req, res) => {
  const interacciones = await prisma.interaction.findMany({
    orderBy: { id: "asc" },
  });

  res.json(interacciones);
});

// GET /api/interacciones/:id
app.get("/api/interacciones/:id", async (req, res) => {
  const id = Number(req.params.id);

  const interaccion = await prisma.interaction.findUnique({ where: { id } });

  if (!interaccion) {
    return res.status(404).json({ error: "Interacción no encontrada" });
  }

  res.json(interaccion);
});

// POST /api/interacciones
app.post("/api/interacciones", async (req, res) => {
  const interaccion = await prisma.interaction.create({ data: req.body });

  res.status(201).json(interaccion);
});

// PUT /api/interacciones/:id
app.put("/api/interacciones/:id", async (req, res) => {
  const id = Number(req.params.id);

  const interaccion = await prisma.interaction.update({
    where: { id },
    data: req.body,
  });

  res.json(interaccion);
});

// PATCH /api/interacciones/:id
app.patch("/api/interacciones/:id", async (req, res) => {
  const id = Number(req.params.id);

  const interaccion = await prisma.interaction.update({
    where: { id },
    data: req.body,
  });

  res.json(interaccion);
});

// DELETE /api/interacciones/:id
app.delete("/api/interacciones/:id", async (req, res) => {
  const id = Number(req.params.id);

  await prisma.interaction.delete({ where: { id } });

  res.status(204).end();
});

// ============================================================
// MATCHES
// ============================================================

// Guarda siempre el id menor en user1_id para no repetir la misma pareja.
function ordenarPareja(datos) {
  if (datos.user1_id === undefined || datos.user2_id === undefined) return datos;

  return {
    ...datos,
    user1_id: Math.min(datos.user1_id, datos.user2_id),
    user2_id: Math.max(datos.user1_id, datos.user2_id),
  };
}

// GET /api/matches
app.get("/api/matches", async (req, res) => {
  const matches = await prisma.match.findMany({
    orderBy: { id: "asc" },
  });

  res.json(matches);
});

// GET /api/matches/:id
app.get("/api/matches/:id", async (req, res) => {
  const id = Number(req.params.id);

  const match = await prisma.match.findUnique({ where: { id } });

  if (!match) {
    return res.status(404).json({ error: "Match no encontrado" });
  }

  res.json(match);
});

// POST /api/matches
app.post("/api/matches", async (req, res) => {
  const match = await prisma.match.create({ data: ordenarPareja(req.body) });

  res.status(201).json(match);
});

// PUT /api/matches/:id
app.put("/api/matches/:id", async (req, res) => {
  const id = Number(req.params.id);

  const match = await prisma.match.update({
    where: { id },
    data: ordenarPareja(req.body),
  });

  res.json(match);
});

// PATCH /api/matches/:id
app.patch("/api/matches/:id", async (req, res) => {
  const id = Number(req.params.id);

  const match = await prisma.match.update({
    where: { id },
    data: ordenarPareja(req.body),
  });

  res.json(match);
});

// DELETE /api/matches/:id
app.delete("/api/matches/:id", async (req, res) => {
  const id = Number(req.params.id);

  await prisma.match.delete({ where: { id } });

  res.status(204).end();
});

// ============================================================
// MENSAJES
// ============================================================

// GET /api/mensajes
app.get("/api/mensajes", async (req, res) => {
  const mensajes = await prisma.message.findMany({
    orderBy: { created_at: "desc" },
  });

  res.json(mensajes);
});

// GET /api/mensajes/:id
app.get("/api/mensajes/:id", async (req, res) => {
  const id = Number(req.params.id);

  const mensaje = await prisma.message.findUnique({ where: { id } });

  if (!mensaje) {
    return res.status(404).json({ error: "Mensaje no encontrado" });
  }

  res.json(mensaje);
});

// POST /api/mensajes
app.post("/api/mensajes", async (req, res) => {
  const mensaje = await prisma.message.create({ data: req.body });

  res.status(201).json(mensaje);
});

// PUT /api/mensajes/:id
app.put("/api/mensajes/:id", async (req, res) => {
  const id = Number(req.params.id);

  const mensaje = await prisma.message.update({
    where: { id },
    data: req.body,
  });

  res.json(mensaje);
});

// PATCH /api/mensajes/:id
app.patch("/api/mensajes/:id", async (req, res) => {
  const id = Number(req.params.id);

  const mensaje = await prisma.message.update({
    where: { id },
    data: req.body,
  });

  res.json(mensaje);
});

// DELETE /api/mensajes/:id
app.delete("/api/mensajes/:id", async (req, res) => {
  const id = Number(req.params.id);

  await prisma.message.delete({ where: { id } });

  res.status(204).end();
});

// ============================================================
// RUTA NO ENCONTRADA Y MANEJO DE ERRORES
// ============================================================

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  // JSON mal formado en el cuerpo.
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo de la petición no es un JSON válido" });
  }

  // Datos que no cumplen el schema de Prisma.
  if (err.name === "PrismaClientValidationError") {
    return res.status(400).json({ error: "Datos inválidos" });
  }

  // Errores conocidos de Prisma.
  switch (err.code) {
    case "P2002": // valor único duplicado
      return res.status(409).json({
        error: "Ya existe un registro con esos valores únicos",
        campos: err.meta?.target,
      });
    case "P2003": // llave foránea inexistente
      return res.status(400).json({ error: "Una de las referencias indicadas no existe" });
    case "P2025": // registro no encontrado
      return res.status(404).json({ error: "Recurso no encontrado" });
    default:
      console.error(err);
      return res.status(500).json({ error: "Error interno del servidor" });
  }
});

// ------------------------------------------------------------
// Inicio del servidor
// ------------------------------------------------------------

app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
