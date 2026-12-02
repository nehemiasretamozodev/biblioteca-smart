export interface Categoria {
  id: string;
  nombre: string;
  descripcion: string | null;
  created_at: string;
}

export interface CategoriaDatos {
  nombre: string;
  descripcion: string | null;
}