import mongoose from "mongoose";

const buildMongoUri = () => {
  const { MONGODB_URI, MONGODB_DB_NAME } = process.env;

  if (!MONGODB_URI) {
    throw new Error("Falta definir la variable MONGODB_URI");
  }

  if (!MONGODB_DB_NAME) {
    throw new Error("Falta definir la variable MONGODB_DB_NAME");
  }

  const uri = MONGODB_URI.trim();
  const questionIndex = uri.indexOf("?");
  const base = (questionIndex === -1 ? uri : uri.slice(0, questionIndex)).replace(/\/+$/, "");
  const query = questionIndex === -1 ? "" : uri.slice(questionIndex + 1);

  const hasCredentials = base.includes("@");
  let pathBase = base;

  if (!base.endsWith(`/${MONGODB_DB_NAME}`)) {
    pathBase = `${base}/${MONGODB_DB_NAME}`;
  }

  const params = new URLSearchParams(query);
  if (hasCredentials && !params.has("authSource")) {
    params.set("authSource", "admin");
  }

  const queryString = params.toString();
  return queryString ? `${pathBase}?${queryString}` : pathBase;
};

export class MongoDBClient {
  static async connect() {
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    const conn = await mongoose.connect(buildMongoUri());
    console.log(`MongoDB conectado en ${conn.connection.host}`);

    return conn;
  }
}
