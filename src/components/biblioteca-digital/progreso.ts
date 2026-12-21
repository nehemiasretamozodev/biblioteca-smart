function clave(usuario: string, libro: string) {
  return `biblioteca-smart:pagina:${usuario}:${libro}`;
}

export function leerPagina(usuario: string, libro: string) {
  try {
    const pagina = Number(localStorage.getItem(clave(usuario, libro)));
    return Number.isSafeInteger(pagina) && pagina > 0 ? pagina : 1;
  } catch {
    return 1;
  }
}

export function guardarPagina(usuario: string, libro: string, pagina: number) {
  try {
    localStorage.setItem(clave(usuario, libro), String(pagina));
    return true;
  } catch {
    return false;
  }
}
