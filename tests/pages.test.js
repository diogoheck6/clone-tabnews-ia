import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

test("a home retorna 200 e mostra 'Em Construção'", async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();

  expect(response.status).toBe(200);
  // Os sinais > e < garantem que o texto está em um elemento da página, e não
  // apenas no <title> ("TabNews — Em Construção").
  expect(html).toContain(">Em Construção<");
});

test("um endereço que não existe retorna 404", async () => {
  const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

  expect(response.status).toBe(404);
});
