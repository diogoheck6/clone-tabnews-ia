import Confetti from "./confetti";

// Revalida a página a cada 60s (ISR): o HTML é servido do cache em vez de
// esperar a API do TabNews a cada requisição.
export const revalidate = 60;

const TABNEWS_URL = "https://www.tabnews.com.br";

async function getTotalContents() {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?per_page=1&strategy=new`,
      { next: { revalidate: 60 }, signal: AbortSignal.timeout(3000) },
    );

    if (!response.ok) return null;

    const total = Number(response.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const totalContents = await getTotalContents();

  return (
    <main>
      <Confetti />
      <p className="badge">Em Construção</p>
      <h1>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto
      </h1>
      <p className="total">
        {totalContents === null ? (
          "Não foi possível carregar o total de conteúdos publicados no TabNews."
        ) : (
          <>
            <strong>{totalContents.toLocaleString("pt-BR")}</strong> conteúdos
            publicados no TabNews
          </>
        )}
      </p>
      <a href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
        Acesse o TabNews oficial
      </a>
    </main>
  );
}
