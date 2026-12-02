import type { Libro } from "@/types/libro";

export interface LibroCatalogo extends Libro {
  portada_url: string | null;
  imagenUrl: string | null;
}