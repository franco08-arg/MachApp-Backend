const { PrismaClient } = require("../../generated/prisma");
const { PrismaNeon } = require("@prisma/adapter-neon");
const { databaseUrl } = require("./env");

const prisma = new PrismaClient({
  adapter: new PrismaNeon({
    connectionString: databaseUrl,
  }),
});

module.exports = prisma;
