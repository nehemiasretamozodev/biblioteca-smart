import { supabase } from "@/lib/supabase";

import type {
  Categoria,
  CategoriaDatos,
} from "@/types/categoria";

const campos = "id,nombre,descripcion,created_at";

// OBTENER CATEGORÍAS

export async function obtenerCategorias(): Promise<Categoria[]> {
  const { data, error, count } = await supabase
    .from("categorias")
    .select(campos, { count: "exact" })
    .order("nombre");

  if (error) throw error;

  if (count !== null && (data?.length ?? 0) < count) {
    throw new Error("Se requiere paginación.");
  }

  return data || [];
}

// REGISTRAR CATEGORÍA

export async function crearCategoria(datos: CategoriaDatos) {
  const { error } = await supabase
    .from("categorias")
    .insert(datos)
    .select("id")
    .single();

  if (error) throw error;
}

// ACTUALIZAR CATEGORÍA

export async function actualizarCategoria(
  id: string,
  datos: CategoriaDatos
) {
  const { error } = await supabase
    .from("categorias")
    .update(datos)
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}

// ELIMINAR CATEGORÍA

export async function eliminarCategoria(id: string) {
  const { error } = await supabase
    .from("categorias")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}

// MENSAJES DE ERROR

export function mensajeErrorCategoria(error: unknown) {
  const codigo =
    typeof error === "object" &&
    error !== null &&
    "code" in error
      ? error.code
      : "";

  if (codigo === "23505") {
    return "Ya existe una categoría con ese nombre.";
  }

  if (codigo === "23503") {
    return "No puedes eliminar esta categoría porque tiene libros asociados.";
  }

  if (codigo === "42501" || codigo === "PGRST116") {
    return "No tienes permisos o el registro ya no está disponible.";
  }

  return "No se pudo completar la operación. Inténtalo nuevamente.";
}