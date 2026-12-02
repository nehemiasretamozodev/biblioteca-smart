import type { Libro, Categoria } from "@/types/libro";
import type { Prestamo } from "@/types/prestamo";

export interface DatoGrafico {
  nombre: string;
  total: number;
}

export function calcularEstadisticas(
  libros: Libro[],
  categorias: Categoria[],
  prestamos: Prestamo[]
) {
  const hoy = new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Lima",
  });

  const ejemplaresDisponibles = libros.reduce(
    (total, libro) => total + libro.cantidad,
    0
  );

  const disponibles = libros.filter(
    (libro) =>
      libro.cantidad > 0 &&
      libro.estado === "disponible"
  ).length;

  const activos = prestamos.filter(
    (item) => item.estado !== "devuelto"
  ).length;

  const devueltos = prestamos.filter(
    (item) => item.estado === "devuelto"
  ).length;

  const vencidos = prestamos.filter(
    (item) =>
      item.estado !== "devuelto" &&
      item.fecha_limite < hoy
  ).length;

  const porCategoria = categorias.map((categoria) => ({
    nombre: categoria.nombre,
    total: libros.filter(
      (libro) => libro.categoria_id === categoria.id
    ).length,
  }));

  const disponibilidad = [
    {
      nombre: "Disponibles",
      total: disponibles,
    },
    {
      nombre: "No disponibles",
      total: libros.length - disponibles,
    },
  ];

  const estados = [
    {
      nombre: "Prestados",
      total: activos - vencidos,
    },
    {
      nombre: "Devueltos",
      total: devueltos,
    },
    {
      nombre: "Vencidos",
      total: vencidos,
    },
  ];

  const [anio, mes] = hoy.split("-").map(Number);

  const mensual = Array.from({ length: 6 }, (_, index) => {
    const fecha = new Date(
      Date.UTC(anio, mes - 1 - 5 + index, 1)
    );

    const clave = fecha.toISOString().slice(0, 7);

    const nombre = fecha.toLocaleDateString("es-PE", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    });

    return {
      nombre,
      total: prestamos.filter(
        (item) => item.fecha_prestamo.startsWith(clave)
      ).length,
    };
  });

  return {
    totalLibros: libros.length,
    ejemplaresDisponibles,
    totalPrestamos: prestamos.length,
    activos,
    devueltos,
    vencidos,
    disponibles,
    porCategoria,
    disponibilidad,
    estados,
    mensual,
  };
}

export type Estadisticas = ReturnType<
  typeof calcularEstadisticas
>;