const parametroId = {
  name: "id",
  in: "path",
  required: true,
  description: "Identificador del registro",
  schema: { type: "integer", minimum: 1 },
};

const parametrosMensajes = [
  {
    name: "page",
    in: "query",
    required: false,
    description: "Número de página (por defecto 1)",
    schema: { type: "integer", minimum: 1, default: 1 },
  },
  {
    name: "limit",
    in: "query",
    required: false,
    description: "Cantidad de mensajes por página (por defecto 10, máximo 50)",
    schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
  },
  {
    name: "match_id",
    in: "query",
    required: false,
    description: "Filtrar por el id del match",
    schema: { type: "integer", minimum: 1 },
  },
  {
    name: "content",
    in: "query",
    required: false,
    description: "Buscar mensajes que contengan este texto (sin distinguir mayúsculas)",
    schema: { type: "string" },
  },
];

const cuerpoJson = (ejemplo) => ({
  required: true,
  content: { "application/json": { example: ejemplo } },
});

const respuestaJson = (descripcion, ejemplo) => ({
  description: descripcion,
  content: { "application/json": { example: ejemplo } },
});

const usuarioEjemplo = {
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
};

const openapi = {
  openapi: "3.0.3",
  info: {
    title: "Mi primera API en express",
    version: "1.0.0",
    description: "Backend Developer Web",
  },
  tags: [
    { name: "GET", description: "Consultas de lectura" },    
    { name: "POST", description: "Creación de registros" },
    { name: "PUT", description: "Actualización completa de registros" },
    { name: "PATCH", description: "Actualización parcial de registros" },
    { name: "DELETE", description: "Eliminación de registros" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Pega el token JWT obtenido en /api/auth/login o /api/auth/registro",
      },
    },
  },
  paths: {
    "/api/saludo": {
      get: {
        tags: ["GET"],
        summary: "Devuelve un saludo",
        responses: {
          200: respuestaJson("Saludo devuelto correctamente", {
            mensaje: "Hola desde mi API",
          }),
        },
      },
    },
    "/api/yo": {
      get: {
        tags: ["GET"],
        summary: "Devuelve datos personales",
        responses: {
          200: respuestaJson("Datos personales", {
            nombre: "Ardey",
            carrera: "Ingeniería de Software",
          }),
        },
      },
    },
    "/api/edad/{anio}": {
      get: {
        tags: ["GET"],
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
          200: respuestaJson("Edad calculada", { anio: 2000, edad: 26 }),
          400: respuestaJson("Año de nacimiento inválido", {
            error: "El año de nacimiento debe ser un número válido",
          }),
        },
      },
    },
    "/api/estado": {
      get: {
        tags: ["GET"],
        summary: "Devuelve el estado del servidor",
        responses: {
          200: respuestaJson("Servidor activo", {
            ok: true,
            estado: "activo",
            uptimeSegundos: 120,
          }),
        },
      },
    },
    "/api/auth/registro": {
      post: {
        tags: ["POST"],
        summary: "Registrar un usuario (create + token de verificación)",
        requestBody: cuerpoJson({
          nombres: "Ana Lucía",
          apellidos: "Quispe Rojas",
          dni: "71234561",
          fecha_nacimiento: "1999-05-14",
          email: "ana.quispe@ejemplo.com",
          password: "secreto123",
        }),
        responses: {
          201: respuestaJson("Usuario registrado", {
            usuario: usuarioEjemplo,
            token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            verification_token: "3f2a9c... (usar en /api/auth/verificar-email)",
          }),
          400: respuestaJson("Datos inválidos", { error: "Faltan campos obligatorios" }),
          409: respuestaJson("Valor único duplicado", {
            error: "Ya existe un registro con esos valores únicos",
            campos: ["email"],
          }),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["POST"],
        summary: "Iniciar sesión y obtener un JWT (login)",
        requestBody: cuerpoJson({
          email: "ana.quispe@ejemplo.com",
          password: "secreto123",
        }),
        responses: {
          200: respuestaJson("Sesión iniciada", {
            token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            usuario: usuarioEjemplo,
          }),
          400: respuestaJson("Datos inválidos", {
            error: "Email y contraseña son obligatorios",
          }),
          401: respuestaJson("Credenciales inválidas", { error: "Credenciales inválidas" }),
        },
      },
    },
    "/api/auth/perfil": {
      get: {
        tags: ["GET"],
        summary: "Datos del usuario autenticado (requiere JWT)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: respuestaJson("Perfil del usuario", usuarioEjemplo),
          401: respuestaJson("No autenticado", {
            error: "Token de autenticación requerido",
          }),
        },
      },
    },
    "/api/auth/verificar-email": {
      post: {
        tags: ["POST"],
        summary: "Verificar el correo con el token recibido",
        requestBody: cuerpoJson({ token: "3f2a9c..." }),
        responses: {
          200: respuestaJson("Correo verificado", {
            mensaje: "Correo verificado correctamente",
          }),
          400: respuestaJson("Token expirado o ausente", { error: "El token expiró" }),
          404: respuestaJson("Token inválido", { error: "Token de verificación no válido" }),
          409: respuestaJson("Token ya usado", { error: "El token ya fue utilizado" }),
        },
      },
    },
    "/api/auth/reenviar-verificacion": {
      post: {
        tags: ["POST"],
        summary: "Generar un nuevo token de verificación de correo",
        requestBody: cuerpoJson({ email: "ana.quispe@ejemplo.com" }),
        responses: {
          201: respuestaJson("Token generado", {
            mensaje: "Token de verificación generado",
            verification_token: "3f2a9c...",
          }),
          404: respuestaJson("Usuario no encontrado", { error: "Usuario no encontrado" }),
          409: respuestaJson("Correo ya verificado", {
            error: "El correo ya está verificado",
          }),
        },
      },
    },
  },
};

function documentarCrud({
  ruta,
  etiqueta,
  crear,
  actualizar,
  respuesta,
  parametrosListar = [],
  requiereAuth = false,
  soloAdmin = false,
}) {
  const conId = `${ruta}/{id}`;
  const seguridad = requiereAuth ? { security: [{ bearerAuth: [] }] } : {};
  const respuesta401 = requiereAuth
    ? { 401: { description: "No autenticado (token JWT requerido)" } }
    : {};
  const respuesta403 = soloAdmin
    ? { 403: { description: "No tienes permisos para esta acción (requiere rol admin)" } }
    : {};

  const operacionActualizar = (metodo) => ({
    tags: [metodo],
    summary: `Actualizar ${etiqueta.toLowerCase()} (${metodo})`,
    parameters: [parametroId],
    ...seguridad,
    requestBody: cuerpoJson(actualizar),
    responses: {
      200: respuestaJson("Registro actualizado", respuesta),
      400: { description: "Datos inválidos" },
      ...respuesta401,
      ...respuesta403,
      404: { description: "Registro no encontrado" },
      409: { description: "Valor único duplicado" },
    },
  });

  openapi.paths[ruta] = {
    get: {
      tags: ["GET"],
      summary: `Listar ${etiqueta.toLowerCase()} (findMany)`,
      ...(parametrosListar.length ? { parameters: parametrosListar } : {}),
      responses: {
        200: respuestaJson("Listado de registros", [respuesta]),
        ...(parametrosListar.length
          ? { 400: { description: "Parámetros de consulta inválidos" } }
          : {}),
      },
    },
    post: {
      tags: ["POST"],
      summary: `Crear ${etiqueta.toLowerCase()} (create)`,
      ...seguridad,
      requestBody: cuerpoJson(crear),
      responses: {
        201: respuestaJson("Registro creado", respuesta),
        400: { description: "Datos inválidos" },
        ...respuesta401,
        409: { description: "Valor único duplicado" },
      },
    },
  };

  openapi.paths[conId] = {
    get: {
      tags: ["GET"],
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
      tags: ["DELETE"],
      summary: `Eliminar ${etiqueta.toLowerCase()} (delete)`,
      parameters: [parametroId],
      ...seguridad,
      responses: {
        204: { description: "Eliminado correctamente (sin contenido)" },
        ...respuesta401,
        ...respuesta403,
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
    respuesta: usuarioEjemplo,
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
    crear: { match_id: 1, content: "¡Hola!" },
    actualizar: { content: "¡Hola! ¿Cómo estás?" },
    parametrosListar: parametrosMensajes,
    requiereAuth: true,
    soloAdmin: true,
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

module.exports = openapi;
