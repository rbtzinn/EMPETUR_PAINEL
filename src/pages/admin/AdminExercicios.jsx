import React, { useState } from "react";
import { Plus } from "lucide-react";
import { chamarAdmin } from "../../utils/admin/adminApi";
import { Aviso, Botao, Composicao, Painel, numero } from "./adminUi";

function DataExibida({ sessao, atual, onAlterada, onSessaoExpirada }) {
  const [data, setData] = useState("");
  const [mensagem, setMensagem] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const salvar = async (evento) => {
    evento.preventDefault();
    setSalvando(true);
    setMensagem(null);
    try {
      const resposta = await chamarAdmin("definirData", { token: sessao.token, data });
      setMensagem({ tipo: "ok", texto: `Data gravada: ${resposta.dataAtualizacao}.` });
      setData("");
      onAlterada();
    } catch (e) {
      if (e.codigo === "sessao") return onSessaoExpirada();
      setMensagem({ tipo: "erro", texto: e.message });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Painel
      titulo="Data exibida no painel"
      descricao="Muda sozinha a cada atualização de categoria. Use só para corrigir."
    >
      <form onSubmit={salvar} className="max-w-md space-y-3">
        <p className="text-[13px] text-[var(--adm-ink-2)]">
          No ar: <strong className="num text-[var(--adm-ink)]">{atual || "não informada"}</strong>
        </p>
        <div className="flex gap-2">
          <label className="sr-only" htmlFor="adm-data">Nova data</label>
          <input
            id="adm-data"
            value={data}
            onChange={(e) => setData(e.target.value)}
            placeholder="dd/mm/aaaa"
            inputMode="numeric"
            pattern="\d{2}/\d{2}/\d{4}"
            required
            className="num h-9 min-w-0 flex-1 rounded-lg border border-[var(--adm-line)] bg-white px-3 text-[13px] outline-none transition-colors focus:border-[var(--adm-accent)]"
          />
          <Botao type="submit" carregando={salvando}>Gravar</Botao>
        </div>
        {mensagem && <Aviso tipo={mensagem.tipo}>{mensagem.texto}</Aviso>}
      </form>
    </Painel>
  );
}

export default function AdminExercicios({ sessao, status, onAlterada, onSessaoExpirada }) {
  const [confirmando, setConfirmando] = useState(null); // ano a desfazer, ou "novo"
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const proximo = String(Math.max(...status.anos.map((a) => Number(a.ano))) + 1);

  // Confere se o link CSV da aba responde de verdade antes de pôr o ano no
  // painel: uma aba não publicada derruba o painel inteiro.
  const incluirNoPainel = async (a) => {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(`${a.link}&_=${Date.now()}`).catch(() => null);
      const texto = resposta?.ok ? await resposta.text() : "";
      if (!resposta?.ok || /^\s*</.test(texto) || !texto.includes("Número do Empenho")) {
        setMensagem({
          tipo: "erro",
          texto: `A aba ${a.ano} ainda não está publicada. Na planilha, use Arquivo > Compartilhar > Publicar na Web e, em "Conteúdo publicado e configurações", marque a aba ${a.ano}. Espere 1 minuto e tente de novo.`,
        });
        setOcupado(false);
        return;
      }
    } catch {
      setOcupado(false);
      return;
    }
    executar("ativarAno", { ano: a.ano }, () => `Exercício ${a.ano} incluído no painel.`);
  };

  const executar = async (acao, dados, sucesso) => {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await chamarAdmin(acao, { token: sessao.token, ...dados });
      setMensagem({ tipo: "ok", texto: sucesso(resposta) });
      onAlterada();
    } catch (e) {
      if (e.codigo === "sessao") return onSessaoExpirada();
      setMensagem({ tipo: "erro", texto: e.message });
    } finally {
      setOcupado(false);
      setConfirmando(null);
    }
  };

  return (
    <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_360px]">
      <Painel
        titulo="Exercícios"
        descricao="Uma aba por ano na planilha. O painel mostra os anos marcados como publicados."
        acao={
          confirmando === "novo" ? (
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-[var(--adm-ink-2)]">Criar a aba {proximo}?</span>
              <Botao variante="primario" carregando={ocupado}
                onClick={() => executar("criarAno", { ano: proximo }, () => `Exercício ${proximo} criado, ainda fora do painel. Antes de incluir, publique a aba: na planilha, Arquivo > Compartilhar > Publicar na Web, marque a aba ${proximo} e depois clique em "Incluir no painel" aqui.`)}>
                Criar
              </Botao>
              <Botao onClick={() => setConfirmando(null)} disabled={ocupado}>Cancelar</Botao>
            </div>
          ) : (
            <Botao onClick={() => setConfirmando("novo")}>
              <Plus className="h-4 w-4" /> Novo exercício {proximo}
            </Botao>
          )
        }
      >
        <div className="space-y-4">
          {mensagem && <Aviso tipo={mensagem.tipo}>{mensagem.texto}</Aviso>}
          <div className="adm-scroll overflow-x-auto">
            <table className="w-full min-w-[640px] text-[13px]">
              <thead>
                <tr className="border-b border-[var(--adm-line)] text-left text-[12px] text-[var(--adm-ink-3)]">
                  <th className="py-2 pr-4 font-medium">Exercício</th>
                  <th className="py-2 pr-4 font-medium">Linhas</th>
                  <th className="w-[42%] py-2 pr-4 font-medium">Composição</th>
                  <th className="py-2 pr-4 font-medium">No painel</th>
                  <th className="py-2 text-right font-medium">Versão anterior</th>
                </tr>
              </thead>
              <tbody>
                {status.anos.map((a) => (
                  <tr key={a.ano} className="border-b border-[#EDF1F6] last:border-b-0">
                    <td className="num py-3 pr-4 text-[15px] font-semibold">{a.ano}</td>
                    <td className="num py-3 pr-4">{numero(a.linhas)}</td>
                    <td className="py-3 pr-4"><Composicao categorias={a.categorias} /></td>
                    <td className="py-3 pr-4">
                      {a.publicado ? (
                        <span className="text-[#155C3A]">Publicado</span>
                      ) : (
                        <span className="inline-flex flex-wrap items-center gap-2">
                          <span className="text-[#6B4A00]">Fora do painel</span>
                          {a.link && (
                            <Botao variante="discreto" carregando={ocupado} onClick={() => incluirNoPainel(a)}>
                              Incluir no painel
                            </Botao>
                          )}
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {!a.backups ? (
                        <span className="text-[var(--adm-ink-3)]">—</span>
                      ) : confirmando === a.ano ? (
                        <span className="inline-flex gap-2">
                          <Botao variante="perigo" carregando={ocupado}
                            onClick={() => executar("desfazer", { ano: a.ano }, (r) => `Exercício ${a.ano} voltou à versão anterior (${numero(r.linhas)} linhas).`)}>
                            Restaurar
                          </Botao>
                          <Botao onClick={() => setConfirmando(null)} disabled={ocupado}>Cancelar</Botao>
                        </span>
                      ) : (
                        <Botao variante="discreto" onClick={() => setConfirmando(a.ano)}>
                          Desfazer última ({a.backups})
                        </Botao>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[12px] text-[var(--adm-ink-3)]">
            Passe o mouse na barra para ver as linhas de cada categoria. Vermelho indica linhas sem categoria, que
            saem na próxima atualização do exercício.
          </p>
        </div>
      </Painel>

      <DataExibida
        sessao={sessao}
        atual={status.ultimaAtualizacao}
        onAlterada={onAlterada}
        onSessaoExpirada={onSessaoExpirada}
      />
    </div>
  );
}
