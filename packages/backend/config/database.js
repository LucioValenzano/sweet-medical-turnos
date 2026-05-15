import mongoose from "mongoose";

const buildMongoUri = () => {
  const { MONGODB_URI, MONGODB_DB_NAME } = process.env;

  if (!MONGODB_URI) {
    throw new Error("Falta definir la variable MONGODB_URI");
  }

  if (!MONGODB_DB_NAME) {
    throw new Error("Falta definir la variable MONGODB_DB_NAME");
  }

  const normalizedUri = MONGODB_URI.endsWith("/")
    ? MONGODB_URI.slice(0, -1)
    : MONGODB_URI;

  return `${normalizedUri}/${MONGODB_DB_NAME}?authSource=admin`;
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
