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
  // First, try to extract just a time-like value (e.g. 1:30, 02:00, 1h30, 1h30min, 1h, 30min)
  const regexTime = /DURA[CÇ][AÃ]O[\s:=-]+(\d{1,2}[.:h]\d{0,2}(?:\s*(?:min|h|hrs?|horas?)?)?)/i;
  const matchTime = obs.match(regexTime);
  if (matchTime && matchTime[1]) {
    return matchTime[1].replace(/[\[\]]/g, "").trim() || "---";
  }
  // Fallback: grab just the first token (word) after DURAÇÃO
  const regexFallback = /DURA[CÇ][AÃ]O[\s:=-]+(\S+)/i;
  const matchFallback = obs.match(regexFallback);
  if (matchFallback && matchFallback[1]) {
    return matchFallback[1].replace(/[\[\]]/g, "").trim() || "---";
  }
  return "---";
};
