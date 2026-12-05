const express = require("express");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi");
const apiRoutes = require("./routes");
const { notFound, errorHandler } = require("./middlewares/error");

const app = express();

app.use(express.json());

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
        const orden = ["GET", "POST", "PUT", "PATCH", "DELETE"];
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

app.get("/", (req, res) => {
  res.redirect("/api-docs");
});

app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
