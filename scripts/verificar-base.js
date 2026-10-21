// Confere as bases publicadas usando exatamente o mesmo pipeline do painel.
// Rodar antes e depois de cada atualização da planilha:
//   npm run verificar:base
// Sai com código 1 se alguma base não carregar ou se houver CPF completo exposto.
import Papa from "papaparse";
import { FONTE_PADRAO, UPDATE_DATE_URL } from "../src/config/dataSources";
import { loadDashboardData, resolverBases } from "../src/utils/DataProcessor";
import { loadDashboardUpdateDate } from "../src/utils/dashboardUpdateDate";
import { isDisplayableCulturalRow } from "../src/utils/dashboardFilters";

const COLUNA_DOCUMENTO = "CPF, CNPJ, IG ou UG/Gestão do Credor";
const moeda = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

let problemas = 0;

console.log("== Bases publicadas ==");
let cpfsExpostos = 0;
const bases = await resolverBases(FONTE_PADRAO);
const usouReserva = bases === FONTE_PADRAO.reserva;
console.log(usouReserva ? "(índice ANOS_PUBLICADOS indisponível: usando lista de reserva)" : "(anos lidos da aba ANOS_PUBLICADOS)");
for (const [i, { ano, url }] of bases.entries()) {
  try {
    const resposta = await fetch(url);
    const texto = await resposta.text();
    const { data } = Papa.parse(texto, { header: true, skipEmptyLines: true });
    const cpfs = data.filter(
      (linha) => String(linha[COLUNA_DOCUMENTO] || "").replace(/\D/g, "").length === 11
    ).length;
    cpfsExpostos += cpfs;
    const semEmpenho = data.filter((linha) => !String(linha["Número do Empenho"] || "").trim()).length;
    console.log(
      `Base ${i + 1} (${ano}): HTTP ${resposta.status}, ${data.length} linhas, ${cpfs} CPF(s) completo(s), ${semEmpenho} sem nº de empenho (ignoradas)`
    );
  } catch (erro) {
    problemas += 1;
    console.log(`Base ${i + 1}: FALHOU (${erro.message})`);
  }
}

console.log("\n== Resultado no painel ==");
try {
  const registros = (await loadDashboardData(FONTE_PADRAO)).filter(isDisplayableCulturalRow);
  const totalLiquidado = registros.reduce((s, r) => s + r.valorLiquidado, 0);

  console.log(`Apresentações exibidas: ${registros.length}`);
  console.log(`Municípios: ${new Set(registros.map((r) => r.municipioNormalizado)).size}`);
  console.log(`Total liquidado: ${moeda(totalLiquidado)}`);
} catch (erro) {
  problemas += 1;
  console.log(`FALHOU: ${erro.message} (o painel mostraria a tela de indisponibilidade)`);
}

const data = await loadDashboardUpdateDate(UPDATE_DATE_URL).catch(() => "");
console.log(`\nData de atualização informada: ${data || "NÃO ENCONTRADA (painel mostra 'indisponível')"}`);
if (!data) problemas += 1;

if (cpfsExpostos > 0) {
  problemas += 1;
  console.log(
    `\nATENÇÃO (LGPD): ${cpfsExpostos} CPF(s) completo(s) nas abas publicadas.` +
      " A tela mascara, mas o CSV público não. Ver docs/MIGRACAO_FONTES.md, passo 3."
  );
}

process.exit(problemas > 0 ? 1 : 0);
