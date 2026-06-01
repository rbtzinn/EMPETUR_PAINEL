import { BLOCKED_CYCLE_TERMS, FILTER_FIELDS } from "../constants/dashboard";
import { normalizarArtista } from "./artistUtils";

const localeCompare = (left, right) =>
  String(left).localeCompare(String(right), "pt-BR", { sensitivity: "base" });

export const isDisplayableCulturalRow = (item) => {
  const cycle = String(item?.ciclo || "").toLowerCase();
  return !BLOCKED_CYCLE_TERMS.some((term) => cycle.includes(term));
};

const getMunicipioValue = (item, useNormalizedMunicipio) =>
  useNormalizedMunicipio ? item.municipioNormalizado : item.municipio;

const matchesField = ({
  item,
  field,
  filterValue,
  allowMacroCycle,
  useNormalizedMunicipio,
}) => {
  if (!filterValue) return true;

  if (field === "municipio") {
    return getMunicipioValue(item, useNormalizedMunicipio) === filterValue;
  }

  if (field === "modelo") {
    if (filterValue === "novo") return item.isNovoModelo === true;
    if (filterValue === "antigo") return item.isNovoModelo === false;
    return true;
  }

  if (field === "ciclo" && allowMacroCycle) {
    return item.ciclo === filterValue || item.cicloMacro === filterValue;
  }


  if (field === "mes") {
    if (!filterValue) return true;
    if (!item.dataEvento || item.dataEvento === "---") return false;
    const mesesNomes = {
      "01": "Jan", "02": "Fev", "03": "Mar", "04": "Abr",
      "05": "Mai", "06": "Jun", "07": "Jul", "08": "Ago",
      "09": "Set", "10": "Out", "11": "Nov", "12": "Dez"
    };
    const partes = String(item.dataEvento).split("/");
    const nomeMes = partes.length >= 2 ? mesesNomes[partes[1]] : null;
    return nomeMes === filterValue;
  }

  return item[field] === filterValue;
};

export const filterRows = (
  data,
  filters,
  {
    allowMacroCycle = false,
    useNormalizedMunicipio = false,
    excludeBlockedTerms = false,
  } = {}
) =>
  data.filter((item) => {
    if (excludeBlockedTerms && !isDisplayableCulturalRow(item)) {
      return false;
    }

    return FILTER_FIELDS.every((field) =>
      matchesField({
        item,
        field,
        filterValue: filters[field],
        allowMacroCycle,
        useNormalizedMunicipio,
      })
    );
  });

export const buildFilterOptions = (
  data,
  filters,
  {
    allowMacroCycle = false,
    useNormalizedMunicipio = false,
    excludeBlockedTerms = false,
  } = {}
) =>
  FILTER_FIELDS.reduce((options, currentField) => {
    const rows = data.filter((item) => {
      if (excludeBlockedTerms && !isDisplayableCulturalRow(item)) {
        return false;
      }

      return FILTER_FIELDS.every((field) => {
        if (field === currentField) return true;

        return matchesField({
          item,
          field,
          filterValue: filters[field],
          allowMacroCycle,
          useNormalizedMunicipio,
        });
      });
    });

    if (currentField === "municipio" && useNormalizedMunicipio) {
      const labelsByValue = new Map();

      rows.forEach((item) => {
        const value = item.municipioNormalizado;
        if (value && !labelsByValue.has(value)) {
          labelsByValue.set(value, item.municipio);
        }
      });

      options[currentField] = Array.from(labelsByValue.entries())
        .map(([value, label]) => ({ value, label }))
        .sort((left, right) => localeCompare(left.label, right.label));

      return options;
    }

    if (currentField === "artista") {
      const labelsByValue = new Map();

      rows.forEach((item) => {
        const value = item.artista;
        if (!value) return;

        const normalizedValue = normalizarArtista(value);
        if (!labelsByValue.has(normalizedValue)) {
          labelsByValue.set(normalizedValue, value);
        }
      });

      options[currentField] = Array.from(labelsByValue.values()).sort(localeCompare);
      return options;
    }

    if (currentField === "mes") {
      const mesesNomes = {
        "01": "Jan", "02": "Fev", "03": "Mar", "04": "Abr",
        "05": "Mai", "06": "Jun", "07": "Jul", "08": "Ago",
        "09": "Set", "10": "Out", "11": "Nov", "12": "Dez"
      };
      const validMonths = new Set();
      rows.forEach(item => {
        if (!item.dataEvento || item.dataEvento === "---") return;
        const partes = String(item.dataEvento).split("/");
        if (partes.length >= 2 && mesesNomes[partes[1]]) {
          validMonths.add(mesesNomes[partes[1]]);
        }
      });
      const order = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
      options[currentField] = order.filter(m => validMonths.has(m));
      return options;
    }

    if (currentField === "modelo") {
      options[currentField] = [
        { value: "novo", label: "Resolução TC 319-2026" },
        { value: "antigo", label: "Modelo Anterior" }
      ];
      return options;
    }

    options[currentField] = [...new Set(rows.map((item) => item[currentField]))]
      .filter(Boolean)
      .sort(localeCompare);

    return options;
  }, {});

