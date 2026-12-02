export type EstadoPrestamo =
  | "prestado"
  | "devuelto"
  | "vencido";

export interface Lector {
  id: string;
  email: string;
}

export interface Prestamo {
  id: string;
  libro_id: string;
  usuario_id: string;
  fecha_prestamo: string;
  fecha_limite: string;
  fecha_devolucion: string | null;
  estado: EstadoPrestamo;
}

export interface PrestamoDatos {
  libro_id: string;
  usuario_id: string;
  fecha_limite: string;
}

export interface PrestamoVista extends Prestamo {
  estadoVisible: EstadoPrestamo;
}