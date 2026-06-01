export const isNovoModelo = (obs = "") => {
  if (!obs) return false;
  const obsUpper = obs.toUpperCase();
  // Aceita HORARIO, HORÁRIO, seguido opcionalmente por : ou - ou espaço
  const temHorario = /HOR[AÁ]RIO[\s:=-]*/i.test(obsUpper);
  const temDuracao = /DURA[CÇ][AÃ]O[\s:=-]*/i.test(obsUpper);
  return temHorario && temDuracao;
};

export const extrairHorarioNovoModelo = (obs = "") => {
  if (!obs) return "---";
  // Encontra HORARIO/HORÁRIO, seus delimitadores e pega o conteúdo até o próximo campo ou quebra
  const regex = /HOR[AÁ]RIO[\s:=-]+([^.\]\n]+?)(?=\s*-?\s*DURA[CÇ][AÃ]O|\s*$|\.|\]|\n)/i;
  const match = obs.match(regex);
  if (match && match[1]) {
    const result = match[1].replace(/[\[\]]/g, "").trim();
    return result || "---";
  }
  return "---";
};

export const extrairDuracaoNovoModelo = (obs = "") => {
  if (!obs) return "---";
  const regex = /DURA[CÇ][AÃ]O[\s:=-]+([^.\]\n]+?)(?=\s*-?\s*HOR[AÁ]RIO|\s*$|\.|\]|\n)/i;
  const match = obs.match(regex);
  if (match && match[1]) {
    const result = match[1].replace(/[\[\]]/g, "").trim();
    return result || "---";
  }
  return "---";
};
