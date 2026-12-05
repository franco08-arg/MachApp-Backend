require("dotenv").config();

const requeridas = ["DATABASE_URL", "JWT_SECRET"];

for (const variable of requeridas) {
  if (!process.env[variable]) {
    throw new Error(`Falta la variable de entorno ${variable}`);
  }
}

module.exports = {
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  port: process.env.PORT || 3000,
};
