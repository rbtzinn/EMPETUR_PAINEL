import { ADMIN_ENDPOINT_URL } from "../../config/dataSources";

// Cliente do App da Web do Apps Script (docs/apps-script/painel.gs).
// "text/plain" evita a checagem prévia de CORS, que o Apps Script não atende;
// o corpo continua sendo JSON e a resposta pode ser lida normalmente.

const CHAVE_SESSAO = "empetur_admin_sessao";

export class AdminApiError extends Error {
  constructor(message, codigo) {
    super(message);
    this.name = "AdminApiError";
    this.codigo = codigo;
  }
}

export const adminConfigurado = () => Boolean(ADMIN_ENDPOINT_URL);

export const chamarAdmin = async (acao, dados = {}) => {
  if (!adminConfigurado()) {
    throw new AdminApiError("A área administrativa ainda não foi configurada.", "nao_configurado");
  }

  let resposta;
  try {
    resposta = await fetch(ADMIN_ENDPOINT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ acao, ...dados }),
    });
  } catch {
    throw new AdminApiError(
      "Sem resposta do servidor da planilha. Se você estava gravando, confira em Histórico se a gravação entrou antes de repetir.",
      "rede"
    );
  }

  let corpo;
  try {
    corpo = await resposta.json();
  } catch {
    throw new AdminApiError("Resposta inesperada do servidor da planilha.", "formato");
  }

  if (!corpo.ok) {
    throw new AdminApiError(corpo.mensagem || "A operação não foi concluída.", corpo.erro);
  }
  return corpo;
};

// A sessão vale só para esta aba do navegador e expira no servidor.
export const lerSessao = () => {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE_SESSAO)) || null;
  } catch {
    return null;
  }
};

export const gravarSessao = (sessao) => {
  try {
    if (sessao) sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    else sessionStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // Sem storage: a sessão dura só enquanto a página estiver aberta.
  }
};
