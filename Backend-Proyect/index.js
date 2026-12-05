const app = require("./src/app");
const { port } = require("./src/config/env");

app.listen(port, () => console.log(`API lista en http://localhost:${port}`));
