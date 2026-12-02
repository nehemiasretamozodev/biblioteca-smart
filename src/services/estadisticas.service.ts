import {
  obtenerLibros,
  obtenerCategorias,
} from "@/services/libros.service";

import {
  obtenerPrestamos,
} from "@/services/prestamos.service";

import {
  calcularEstadisticas,
} from "@/utils/estadisticas";

export async function obtenerEstadisticas(
  usuarioId: string,
  esAdmin: boolean
) {
  const [libros, categorias, prestamos] =
    await Promise.all([
      obtenerLibros(),
      obtenerCategorias(),
      obtenerPrestamos(),
    ]);

  const prestamosPermitidos = esAdmin
    ? prestamos
    : prestamos.filter(
        (item) => item.usuario_id === usuarioId
      );

  return calcularEstadisticas(
    libros,
    categorias,
    prestamosPermitidos
  );
}