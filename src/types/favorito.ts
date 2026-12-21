import type { LibroDigitalVista } from "@/types/libro-digital";

export interface Favorito {
  usuario_id: string;
  libro_digital_id: string;
  created_at: string;
}

export interface FavoritoVista extends Favorito {
  libro: LibroDigitalVista;
}