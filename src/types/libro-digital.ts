export interface LibroDigital {
  id: string;
  titulo: string;
  autor: string;
  categoria_id: string;
  descripcion: string | null;
  archivo_path: string;
  tamano_bytes: number;
  licencia: string;
  publicado: boolean;
  created_at: string;
  updated_at: string;
}

export interface LibroDigitalDatos {
  titulo: string;
  autor: string;
  categoria_id: string;
  descripcion: string | null;
  licencia: string;
}

export interface LibroDigitalRegistro
  extends LibroDigitalDatos {
  archivo: File;
}

export interface LibroDigitalVista
  extends LibroDigital {
  categoriaNombre: string;
}