import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

const STARTUP_TIMEOUT = 30_000;
const SHUTDOWN_TIMEOUT = 5_000;

const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");

// Usa uma porta livre para não conflitar com um `npm run dev` em execução.
async function getFreePort() {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  await once(server, "close");
  return port;
}

function hasExited(server) {
  return server.exitCode !== null || server.signalCode !== null;
}

async function waitForServer(server, baseUrl) {
  const deadline = Date.now() + STARTUP_TIMEOUT;

  while (Date.now() < deadline) {
    if (hasExited(server)) {
      throw new Error("O servidor do Next.js encerrou antes de ficar pronto.");
    }

    try {
      await fetch(baseUrl, { signal: AbortSignal.timeout(5_000) });
      return;
    } catch {
      await sleep(100);
    }
  }

  throw new Error("O servidor do Next.js não respondeu a tempo.");
}

async function stopServer(server) {
  if (hasExited(server)) return;

  const exited = once(server, "exit");
  const forceKill = setTimeout(() => server.kill("SIGKILL"), SHUTDOWN_TIMEOUT);
  server.kill("SIGTERM");
  await exited;
  clearTimeout(forceKill);
}

export default async function setup(project) {
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  // Executa o Next.js diretamente, sem `npm`/`npx`, para que o sinal de
  // encerramento chegue ao próprio servidor.
  const server = spawn(
    process.execPath,
    [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "ignore", "inherit"],
    },
  );

  try {
    await waitForServer(server, baseUrl);
  } catch (error) {
    await stopServer(server);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return () => stopServer(server);
}
