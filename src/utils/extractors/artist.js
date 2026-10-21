import { normalizarEspacos } from "../stringUtils";
import { canonizarArtista } from "../artistUtils";

export const extrairArtista = (obsOriginal) => {
  if (!obsOriginal) return "NÃO IDENTIFICADO";

  let obs = normalizarEspacos(obsOriginal.toUpperCase());

  const regexNovoModelo = /ATRA[CÇ][AÃ]O[\s:=-]+([^.]+?)(?=\s*-?\s*LOCAL|\s*-?\s*DATA|\s*-?\s*HOR[AÁ]RIO|\s*-?\s*DURA[CÇ][AÃ]O|\s*-?\s*CONTRATO|\s*-?\s*PROCESSO|\.|$)/i;
  const matchNovo = obs.match(regexNovoModelo);
  
  let artistaRaw = "NÃO IDENTIFICADO";

  if (matchNovo && matchNovo[1]) {
    artistaRaw = matchNovo[1].trim();
  } else {
    const regexArtista =
      /(?:(?:\d{1,2}\s+)?(?:A?PRE[A-ZÇÃ.]*|PRESENT[A-ZÇÃ.]*)(?:\s*ART[IÍ]STIC[A-Z.]*)?|ART[IÍ]STIC[A-Z.]*|SHOW|CONTRATA[ÇC][ÃA]O|CACH[EÊ])(?:.*?)\s+(?:DE|DA|DO|DAS|DOS)\s+(.+?)(?:,|\s+NO\s+|\s+NA\s+|\s+EM\s+|\s+PARA\s+|\s+DURANTE\s+|\s+NO\s+DIA|\s*EVENTO|\s*-\s*|$)/;

    const match = obs.match(regexArtista);

    if (match?.[1]) {
      artistaRaw = match[1].replace(/\(.*?\)/g, "").trim();
    } else if (/^(?:BANDA|ORQUESTRA|GRUPO|CANTORA?|DJ)\s+[^,]+,/.test(obs)) {
      // Observação que começa direto pela atração: "BANDA X (CONVITE), NO ARRAIÁ..."
      artistaRaw = obs.match(/^([^,]+),/)[1].replace(/\(.*?\)/g, "").trim();
    } else if (/FESTIVAL|PERNAMBUCO MEU PA[IÍ]S|CARNAVAL|S[ÃA]O JO[ÃA]O|FESTA/i.test(obs)) {
      const regexFallback = /^(.+?)(?:,|\s+NO\s+|\s+NA\s+|\s+EM\s+)/;
      const fallbackMatch = obs.match(regexFallback);
      if (fallbackMatch?.[1]) {
        artistaRaw = fallbackMatch[1].replace(/\(.*?\)/g, "").trim();
      }
    }
  }

  artistaRaw = artistaRaw
    .replace(
      /^(?:UM|UMA|DOIS|DUAS|TR[EÊ]S|QUATRO)?\s*(?:\(\d{1,2}\))?\s*(?:APRESENTA[ÇC][OÕ]ES|APRESENTA[ÇC][ÃA]O|SHOWS?|ART[IÍ]STIC[A-Z.]*)*\s*(?:DE|DA|DO|DAS|DOS)?\s*/i,
      ""
    )
    .replace(/^\d{1,2}\s+/, "")
    .trim();

  const palavrasSujas = [
    "APRESENTAÇÕES",
    "APRESENTACOES",
    "APRESENTAÇÃO",
    "APRESENTACAO",
    "PRESENTAÇÃO",
    "PRESENTACAO",
    "APRESEN",
    "PRESE",
    "ARTÍSTICAS",
    "ARTISTICAS",
    "ARTÍSTICA",
    "ARTISTICA",
    "CONTRATAÇÃO",
    "CONTRATACAO",
    "VALOR",
    "REFERENTE",
    "PROCESSO",
    "PAGAMENTO",
  ];

  palavrasSujas.forEach((ps) => {
    if (artistaRaw.startsWith(ps)) {
      artistaRaw = artistaRaw.replace(ps, "").trim();
    }
  });

  artistaRaw = artistaRaw
    .replace(/^(DE|DA|DO|DAS|DOS)\s+/, "")
    .replace(/^(?:O\s+|A\s+)?(?:CANTORA?|ARTISTA|BANDA)\s+/i, "")
    .replace(/\s*-\s*$/, "")
    .replace(/\s*(?:FESTIVAL|PERNAMBUCO MEU PA[IÍ]S|EDI[ÇC][ÃA]O|POLO|NA CIDADE).*$/i, "")
    .trim();

  return canonizarArtista(artistaRaw);
};
