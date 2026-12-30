import { Pool } from "pg";

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  connectionTimeoutMillis: 5_000,
});

// Sem este listener, a queda de uma conexão ociosa derrubaria o processo.
pool.on("error", (error) => {
  console.error("Erro em uma conexão ociosa com o banco de dados:", error);
});

export function query(text, values) {
  return pool.query(text, values);
}
