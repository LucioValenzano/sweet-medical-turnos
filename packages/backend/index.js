import "dotenv/config";
import express from "express";
import cors from "cors";
import medicoRouter from "./routes/medico.routes.js";
import disponibilidadRouter from "./routes/disponibilidad.routes.js";

const app = express();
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
  console.log(`Healthcheck contestado correctamente`);
});

app.use("/v1/medicos", medicoRouter);
app.use("/v1/medicos", disponibilidadRouter);

app.listen(process.env.SERVER_PORT, () => {
  console.log(`Backend escuchando en puerto ${process.env.SERVER_PORT}`);
});
