import "dotenv/config";
import express from "express";
import cors from "cors";
import router from "./routes/router.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { errorLogger } from "./middlewares/errorLogger.js";
import { notFoundHandler } from "./middlewares/notFoundHandler.js";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import { MongoDBClient } from "./config/database.js";

const app = express();
const swaggerDocument = YAML.load("../common/Docs/openapi.yaml");

const PORT = process.env.PORT || process.env.SERVER_PORT || 8000;

const start = async () => {
  try {
    await MongoDBClient.connect();

    app.listen(PORT, () => {
      console.log(`Backend escuchando en puerto ${PORT}`);
    });
  } catch (error) {
    console.error("Error al iniciar la aplicacion:", error.message);
    process.exit(1);
  }
};

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(express.json());

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
      : true,
  }),
);

app.get("/hello", (req, res) => {
  res.json({ message: "hello world" });
});

app.get("/v1/healthcheck", (req, res) => {
  res.json({ status: "ok" });
  console.log("Healthcheck contestado correctamente");
});

app.use(router);

app.use(notFoundHandler);
app.use(errorLogger);
app.use(errorHandler);

start();
