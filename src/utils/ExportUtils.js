import { saveAs } from 'file-saver';

// Colunas dos arquivos de dados abertos. O valor é o liquidado.
const COLUNAS_EXPORTACAO = [
  { header: 'Nº EMPENHO', key: 'empenho', width: 18 },
  { header: 'ARTISTA', key: 'artista', width: 40 },
  { header: 'MUNICÍPIO', key: 'municipio', width: 25 },
  { header: 'CICLO CULTURAL', key: 'ciclo', width: 20 },
  { header: 'DATA DO EVENTO', key: 'data', width: 18 },
  { header: 'VALOR LIQUIDADO (R$)', key: 'liquidado', width: 22 },
];

const toLinhaExportacao = (d) => ({
  empenho: d.numeroEmpenho || '',
  artista: (d.artista || '').toUpperCase(),
  municipio: (d.municipio || '').toUpperCase(),
  ciclo: d.ciclo || '',
  data: d.dataEvento || '',
  liquidado: Number(d.valorLiquidado) || 0,
});

const dataArquivo = () => new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');

export const exportarParaExcelPersonalizado = async (dados) => {
  if (dados.length === 0) return;

  // exceljs é grande; só é baixado quando alguém exporta.
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Relatório Cultural');

  worksheet.columns = COLUNAS_EXPORTACAO;

  const headerRow = worksheet.getRow(1);
  headerRow.height = 30;

  headerRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '0B2341' } };
    cell.font = { color: { argb: 'FFFFFF' }, bold: true, size: 11 };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = { bottom: { style: 'medium', color: { argb: '00AEEF' } } };
  });

  dados.forEach((d) => {
    const row = worksheet.addRow(toLinhaExportacao(d));

    row.height = 20;
    row.alignment = { vertical: 'middle' };

    const valorCell = row.getCell('liquidado');
    valorCell.numFmt = '"R$ "#,##0.00';
    valorCell.font = { bold: true, color: { argb: '00AEEF' } };
    valorCell.alignment = { horizontal: 'right', vertical: 'middle' };
  });

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1 && rowNumber % 2 === 0) {
      row.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8FAFC' } };
      });
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `Relatorio_Cultural_PE_${dataArquivo()}.xlsx`);
};

// Dados abertos em CSV (separador ";" e vírgula decimal, padrão do Excel em pt-BR)
export const exportarParaCSV = (dados) => {
  if (dados.length === 0) return;
  const separador = ';';
  const aspas = (valor) => `"${String(valor).replace(/"/g, '""')}"`;
  const moeda = (valor) => aspas(Number(valor || 0).toFixed(2).replace('.', ','));

  const cabecalho = COLUNAS_EXPORTACAO.map((c) => c.header).join(separador) + '\n';

  const linhas = dados.map((d) => {
    const l = toLinhaExportacao(d);
    return [
      aspas(l.empenho),
      aspas(l.artista),
      aspas(l.municipio),
      aspas(l.ciclo),
      aspas(l.data),
      moeda(l.liquidado),
    ].join(separador);
  }).join('\n');

  // BOM para forçar o UTF-8 (caracteres com acentos) no Windows
  const blob = new Blob(['﻿' + cabecalho + linhas], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, `Dados_Abertos_Cultura_${dataArquivo()}.csv`);
};
