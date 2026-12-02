export interface Categoria {
  id: string;
  nombre: string;
}

export interface Libro {
  id: string;
  titulo: string;
  autor: string;
  isbn: string | null;
  categoria_id: string;
  cantidad: number;
  descripcion: string | null;
  estado: "disponible" | "no_disponible";
}

export type LibroDatos = Omit<Libro, "id">;