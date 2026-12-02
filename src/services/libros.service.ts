import { supabase } from "@/lib/supabase";

import type {
  Libro,
  LibroDatos,
  Categoria,
} from "@/types/libro";

const campos =
  "id,titulo,autor,isbn,categoria_id,cantidad,descripcion,estado";

// OBTENER LIBROS

export async function obtenerLibros(): Promise<Libro[]> {
  const { data, error, count } = await supabase
    .from("libros")
    .select(campos, { count: "exact" })
    .order("titulo");

  if (error) throw error;

  if (count !== null && (data?.length ?? 0) < count) {
    throw new Error("El catálogo requiere paginación.");
  }

  return (data || []) as Libro[];
}

// OBTENER CATEGORÍAS

export async function obtenerCategorias(): Promise<Categoria[]> {
  const { data, error } = await supabase
    .from("categorias")
    .select("id,nombre")
    .order("nombre");

  if (error) throw error;

  return data || [];
}

// REGISTRAR LIBRO

export async function crearLibro(libro: LibroDatos) {
  const { error } = await supabase
    .from("libros")
    .insert(libro)
    .select("id")
    .single();

  if (error) throw error;
}

// ACTUALIZAR LIBRO

export async function actualizarLibro(
  id: string,
  libro: LibroDatos
) {
  const { error } = await supabase
    .from("libros")
    .update(libro)
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}

// ELIMINAR LIBRO

export async function eliminarLibro(id: string) {
  const { error } = await supabase
    .from("libros")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}