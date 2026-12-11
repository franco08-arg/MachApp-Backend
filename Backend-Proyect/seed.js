require("dotenv").config();

const { createHash } = require("node:crypto");
const { PrismaClient } = require("./generated/prisma");
const { PrismaNeon } = require("@prisma/adapter-neon");
const { hashPasswordSync } = require("./src/lib/password");

if (!process.env.DATABASE_URL) {
  throw new Error("Falta la variable de entorno DATABASE_URL");
}

const prisma = new PrismaClient({
  adapter: new PrismaNeon({
    connectionString: process.env.DATABASE_URL,
  }),
});

const DEMO_PASSWORD_HASH = hashPasswordSync("secreto123");

const usuarios = [
  {
    nombres: "Ana Lucía",
    apellidos: "Quispe Rojas",
    dni: "71234561",
    fecha_nacimiento: new Date("1999-05-14T00:00:00Z"),
    email: "ana.quispe@ejemplo.com",
    password_hash: DEMO_PASSWORD_HASH,
    role: "user",
    terms_accepted_at: new Date("2026-11-19T09:00:00Z"),
    email_verified: true,
  },
  {
    nombres: "Carlos Eduardo",
    apellidos: "Mendoza Huamán",
    dni: "72345672",
    fecha_nacimiento: new Date("1997-08-22T00:00:00Z"),
    email: "carlos.mendoza@ejemplo.com",
    password_hash: DEMO_PASSWORD_HASH,
    role: "user",
    terms_accepted_at: new Date("2026-11-19T09:05:00Z"),
    email_verified: false,
  },
  {
    nombres: "Valeria Sofía",
    apellidos: "Flores Paredes",
    dni: "73456783",
    fecha_nacimiento: new Date("2000-01-10T00:00:00Z"),
    email: "valeria.flores@ejemplo.com",
    password_hash: DEMO_PASSWORD_HASH,
    role: "user",
    terms_accepted_at: new Date("2026-11-19T09:10:00Z"),
    email_verified: true,
  },
  {
    nombres: "Diego Alonso",
    apellidos: "Salazar Torres",
    dni: "74567894",
    fecha_nacimiento: new Date("1998-11-03T00:00:00Z"),
    email: "diego.salazar@ejemplo.com",
    password_hash: DEMO_PASSWORD_HASH,
    role: "user",
    terms_accepted_at: new Date("2026-11-19T09:15:00Z"),
    email_verified: true,
  },
  {
    nombres: "María Fernanda",
    apellidos: "Castillo Vega",
    dni: "75678905",
    fecha_nacimiento: new Date("2001-03-27T00:00:00Z"),
    email: "maria.castillo@ejemplo.com",
    password_hash: DEMO_PASSWORD_HASH,
    role: "user",
    terms_accepted_at: new Date("2026-11-19T09:20:00Z"),
    email_verified: false,
  },
  // Credenciales de prueba para la matriz de roles/permisos.
  // Password de ambos: secreto123
  {
    nombres: "Admin",
    apellidos: "MachApp",
    dni: "70000001",
    fecha_nacimiento: new Date("1990-01-01T00:00:00Z"),
    email: "admin@machapp.com",
    password_hash: DEMO_PASSWORD_HASH,
    role: "admin",
    terms_accepted_at: new Date("2026-11-19T09:30:00Z"),
    email_verified: true,
  },
  {
    nombres: "Usuario",
    apellidos: "Normal",
    dni: "70000002",
    fecha_nacimiento: new Date("1995-06-15T00:00:00Z"),
    email: "usuario@machapp.com",
    password_hash: DEMO_PASSWORD_HASH,
    role: "user",
    terms_accepted_at: new Date("2026-11-19T09:35:00Z"),
    email_verified: true,
  },
];

const interacciones = [
  ["ana.quispe@ejemplo.com", "carlos.mendoza@ejemplo.com"],
  ["carlos.mendoza@ejemplo.com", "valeria.flores@ejemplo.com"],
  ["valeria.flores@ejemplo.com", "diego.salazar@ejemplo.com"],
  ["diego.salazar@ejemplo.com", "maria.castillo@ejemplo.com"],
  ["maria.castillo@ejemplo.com", "ana.quispe@ejemplo.com"],
];

const parejas = [
  ["ana.quispe@ejemplo.com", "carlos.mendoza@ejemplo.com"],
  ["carlos.mendoza@ejemplo.com", "valeria.flores@ejemplo.com"],
  ["valeria.flores@ejemplo.com", "diego.salazar@ejemplo.com"],
  ["diego.salazar@ejemplo.com", "maria.castillo@ejemplo.com"],
  ["maria.castillo@ejemplo.com", "ana.quispe@ejemplo.com"],
];

const conversaciones = [
  {
    pareja: ["ana.quispe@ejemplo.com", "carlos.mendoza@ejemplo.com"],
    emisor: "ana.quispe@ejemplo.com",
    contenido: "¡Hola Carlos! Me gustó tu perfil",
    creado: "2026-11-19T10:00:00Z",
  },
  {
    pareja: ["carlos.mendoza@ejemplo.com", "valeria.flores@ejemplo.com"],
    emisor: "carlos.mendoza@ejemplo.com",
    contenido: "Hola Valeria, ¿cómo estás?",
    creado: "2026-11-19T11:00:00Z",
  },
  {
    pareja: ["valeria.flores@ejemplo.com", "diego.salazar@ejemplo.com"],
    emisor: "valeria.flores@ejemplo.com",
    contenido: "¡Hola Diego! Encantada de conocerte",
    creado: "2026-11-19T12:00:00Z",
  },
  {
    pareja: ["diego.salazar@ejemplo.com", "maria.castillo@ejemplo.com"],
    emisor: "diego.salazar@ejemplo.com",
    contenido: "Hola María, ¿qué tal tu día?",
    creado: "2026-11-19T13:00:00Z",
  },
  {
    pareja: ["maria.castillo@ejemplo.com", "ana.quispe@ejemplo.com"],
    emisor: "maria.castillo@ejemplo.com",
    contenido: "¡Hola Ana! Gracias por conectar",
    creado: "2026-11-19T14:00:00Z",
  },
];

async function main() {
  await prisma.message.deleteMany();
  await prisma.match.deleteMany();
  await prisma.interaction.deleteMany();
  await prisma.emailVerificationToken.deleteMany();
  await prisma.user.deleteMany();

  const usuariosGuardados = [];

  for (const usuario of usuarios) {
    const guardado = await prisma.user.upsert({
      where: { email: usuario.email },
      update: usuario,
      create: usuario,
    });
    usuariosGuardados.push(guardado);
  }

  const porEmail = new Map(usuariosGuardados.map((usuario) => [usuario.email, usuario]));
  const idDe = (email) => porEmail.get(email).id;

  for (const usuario of usuariosGuardados) {
    const token_hash = createHash("sha256").update(`demo-token:${usuario.email}`).digest("hex");
    await prisma.emailVerificationToken.upsert({
      where: { token_hash },
      update: {
        user_id: usuario.id,
        used_at: usuario.email_verified ? usuario.terms_accepted_at : null,
        expires_at: new Date("2027-11-19T09:00:00Z"),
      },
      create: {
        token_hash,
        user_id: usuario.id,
        expires_at: new Date("2027-11-19T09:00:00Z"),
        used_at: usuario.email_verified ? usuario.terms_accepted_at : null,
      },
    });
  }

  for (const [origen, destino] of interacciones) {
    const user_id = idDe(origen);
    const target_user_id = idDe(destino);
    await prisma.interaction.upsert({
      where: {
        user_id_target_user_id_type: { user_id, target_user_id, type: "like" },
      },
      update: {},
      create: { user_id, target_user_id, type: "like" },
    });
  }

  for (const [correo1, correo2] of parejas) {
    const [user1_id, user2_id] = [idDe(correo1), idDe(correo2)].sort((a, b) => a - b);
    await prisma.match.upsert({
      where: { user1_id_user2_id: { user1_id, user2_id } },
      update: {},
      create: { user1_id, user2_id },
    });
  }

  for (const conversacion of conversaciones) {
    const [correo1, correo2] = conversacion.pareja;
    const [user1_id, user2_id] = [idDe(correo1), idDe(correo2)].sort((a, b) => a - b);
    const match = await prisma.match.findUnique({
      where: { user1_id_user2_id: { user1_id, user2_id } },
    });

    await prisma.message.create({
      data: {
        match_id: match.id,
        sender_id: idDe(conversacion.emisor),
        content: conversacion.contenido,
        created_at: new Date(conversacion.creado),
      },
    });
  }

  const conteos = {
    users: await prisma.user.count(),
    emailVerificationTokens: await prisma.emailVerificationToken.count(),
    interactions: await prisma.interaction.count(),
    matches: await prisma.match.count(),
    messages: await prisma.message.count(),
  };
  console.log("Datos registrados:", conteos);
  console.log("Credenciales de prueba:");
  console.log("  admin   -> admin@machapp.com   / secreto123 (role: admin)");
  console.log("  usuario -> usuario@machapp.com / secreto123 (role: user)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
