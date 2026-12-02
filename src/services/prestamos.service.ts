import { supabase } from "@/lib/supabase";
import { obtenerLibros } from "@/services/libros.service";

import type {
  Prestamo,
  PrestamoDatos,
  Lector,
} from "@/types/prestamo";

// OBTENER PRESTAMOS

export async function obtenerPrestamos(): Promise<Prestamo[]> {
  const { data, error, count } = await supabase
    .from("prestamos")
    .select(
      "id,libro_id,usuario_id,fecha_prestamo,fecha_limite,fecha_devolucion,estado",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (error) throw error;

  if (count !== null && (data?.length ?? 0) < count) {
    throw new Error("El historial requiere paginación.");
  }

  return data || [];
}

// OBTENER LECTORES

export async function obtenerLectores(): Promise<Lector[]> {
  const { data, error } = await supabase.rpc(
    "obtener_lectores"
  );

  if (error) throw error;

  return data || [];
}

// CARGAR DATOS DEL MODULO

export async function obtenerDatosPrestamos(
  esAdmin: boolean
) {
  const [prestamos, libros, lectores] = await Promise.all([
    obtenerPrestamos(),
    obtenerLibros(),
    esAdmin
      ? obtenerLectores()
      : Promise.resolve([] as Lector[]),
  ]);

  return { prestamos, libros, lectores };
}

// REGISTRAR PRESTAMO

export async function registrarPrestamo(
  datos: PrestamoDatos
) {
  const { error } = await supabase.rpc(
    "registrar_prestamo",
    {
      p_libro_id: datos.libro_id,
      p_usuario_id: datos.usuario_id,
      p_fecha_limite: datos.fecha_limite,
    }
  );

  if (error) throw error;
}

// REGISTRAR DEVOLUCION

export async function registrarDevolucion(
  id: string
) {
  const { error } = await supabase.rpc(
    "registrar_devolucion",
    {
      p_prestamo_id: id,
    }
  );

  if (error) throw error;
}