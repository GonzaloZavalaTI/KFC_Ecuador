const path = require("path");
const dotenv = require("dotenv");

// Cargar el archivo .env pasado por argumento (ej: .env.sierra)
const envFile = process.argv[2] || ".env.sierra";
dotenv.config({ path: path.resolve(__dirname, "..", envFile) });

const express = require("express");
const cors = require("cors");
const { getPool } = require("./config/db");

const menuRoutes = require("./routes/menu.routes");
const clientesRoutes = require("./routes/clientes.routes");
const pedidosRoutes = require("./routes/pedidos.routes");
const nacionalRoutes = require("./routes/nacional.routes");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Endpoint de salud para verificar cada nodo
app.get("/api/health", async (req, res) => {
  try {
    await getPool();
    res.json({
      status: "ok",
      region: process.env.REGION,
      kiosko: process.env.KIOSKO_ID,
      database: process.env.DB_DATABASE,
      is_hub: process.env.IS_HUB === "true",
    });
  } catch (err) {
    res
      .status(500)
      .json({
        status: "error",
        region: process.env.REGION,
        detalle: err.message,
      });
  }
});

// Rutas REST
app.use("/api/menu", menuRoutes);
app.use("/api/clientes", clientesRoutes);
app.use("/api/pedidos", pedidosRoutes);
app.use("/api/nacional", nacionalRoutes);

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(
    `KFC Ecuador API [${process.env.REGION}] corriendo en http://localhost:${PORT}`,
  );
  console.log(
    `Kiosco: ${process.env.KIOSKO_ID} | BD: ${process.env.DB_DATABASE}`,
  );
  console.log(`==================================================`);
});
