// Linhas sintéticas no formato da exportação do e-Fisco. Não usar dados reais
// aqui: o repositório é público e a base contém CPF de credores.
export const linhaBase = (overrides = {}) => ({
  "Número do Empenho": "2026NE000001",
  "Data do Empenho": "05/02/2026",
  "Tipo de Despesa": "NORMAL",
  "Detalhamento da Despesa Gerencial": "CARNAVAL",
  "Observação do Empenho":
    "APRESENTAÇÃO ARTÍSTICA DA BANDA TESTE DO FREVO NO CARNAVAL DE OLINDA, NO DIA 10/02/2026",
  "CPF, CNPJ, IG ou UG/Gestão do Credor": "12.345.678/0001-90",
  "Nome ou Razão Social do Credor": "PRODUTORA TESTE LTDA",
  "Valor Total Empenhado": "50.000,00",
  "Valor Total Reforçado": "0,00",
  "Valor Total Anulado": "0,00",
  "Valor Empenhado Atual": "50.000,00",
  "Total Liquidado": "50.000,00",
  "Total Pago": "50.000,00",
  ...overrides,
});
