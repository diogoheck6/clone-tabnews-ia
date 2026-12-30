import { Client } from "pg";
import { expect, inject, onTestFinished, test } from "vitest";

const statusUrl = `${inject("baseUrl")}/api/v1/status`;

async function connectToDatabase() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });
  await client.connect();
  onTestFinished(() => client.end());
  return client;
}

async function getStatus() {
  const response = await fetch(statusUrl);
  expect(response.status).toBe(200);
  return response.json();
}

test("GET /api/v1/status retorna a data e a hora atual a cada requisição", async () => {
  for (let i = 0; i < 2; i++) {
    const before = Date.now();
    const { updated_at } = await getStatus();
    const after = Date.now();

    const updatedAt = Date.parse(updated_at);
    expect(new Date(updatedAt).toISOString()).toBe(updated_at);
    expect(updatedAt).toBeGreaterThanOrEqual(before);
    expect(updatedAt).toBeLessThanOrEqual(after);
  }
});

test("GET /api/v1/status retorna a versão e o máximo de conexões do banco", async () => {
  const client = await connectToDatabase();
  const version = await client.query("SHOW server_version");
  const maxConnections = await client.query("SHOW max_connections");

  const { database } = (await getStatus()).dependencies;

  expect(database.version).toBe(version.rows[0].server_version.split(" ")[0]);
  expect(database.max_connections).toBe(
    Number(maxConnections.rows[0].max_connections),
  );
});

test("GET /api/v1/status conta as conexões abertas no banco", async () => {
  const before = (await getStatus()).dependencies.database.opened_connections;
  expect(before).toBeGreaterThanOrEqual(1);

  await connectToDatabase();
  await connectToDatabase();

  const after = (await getStatus()).dependencies.database.opened_connections;
  expect(after).toBe(before + 2);
});

test("GET /api/v1/status responde à requisição", async () => {
  await fetch(statusUrl);
});
