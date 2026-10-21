// localStorage pode lançar exceção (aba anônima, cookies bloqueados, políticas
// corporativas). Preferências do visitante não podem derrubar o site.
export const safeGetItem = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const safeSetItem = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sem storage: a preferência vale só nesta visita.
  }
};
