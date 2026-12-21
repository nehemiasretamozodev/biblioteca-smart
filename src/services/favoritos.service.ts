import { supabase } from "@/lib/supabase";

import type {
  Favorito,
  FavoritoVista,
} from "@/types/favorito";

import {
  obtenerLibrosDigitales,
} from "@/services/biblioteca-digital.service";

// ==========================================
// OBTENER FAVORITOS DEL USUARIO
// ==========================================

export async function obtenerFavoritos(
  usuarioId: string
): Promise<Favorito[]> {
  const { data, error, count } = await supabase
    .from("favoritos")
    .select(
      "usuario_id, libro_digital_id, created_at",
      { count: "exact" }
    )
    .eq("usuario_id", usuarioId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  if (count !== null && count > (data?.length ?? 0)) {
    throw new Error(
      "No se pudo obtener la colección completa."
    );
  }

  return (data ?? []) as Favorito[];
}

// ==========================================
// OBTENER IDENTIFICADORES DE FAVORITOS
// ==========================================

export async function obtenerIdsFavoritos(
  usuarioId: string
): Promise<string[]> {
  const favoritos = await obtenerFavoritos(usuarioId);

  return favoritos.map(
    (favorito) => favorito.libro_digital_id
  );
}

// ==========================================
// OBTENER FAVORITOS CON DATOS DEL LIBRO
// ==========================================

export async function obtenerFavoritosDetallados(
  usuarioId: string
): Promise<FavoritoVista[]> {
  const [favoritos, libros] = await Promise.all([
    obtenerFavoritos(usuarioId),
    obtenerLibrosDigitales(),
  ]);

  const librosMap = new Map(
    libros
      .filter((libro) => libro.publicado)
      .map((libro) => [libro.id, libro])
  );

  const resultado: FavoritoVista[] = [];

  for (const favorito of favoritos) {
    const libro = librosMap.get(
      favorito.libro_digital_id
    );

    if (libro) {
      resultado.push({
        ...favorito,
        libro,
      });
    }
  }

  return resultado;
}

// ==========================================
// AGREGAR LIBRO A FAVORITOS
// ==========================================

export async function agregarFavorito(
  usuarioId: string,
  libroDigitalId: string
): Promise<void> {
  const { error } = await supabase
    .from("favoritos")
    .insert({
      usuario_id: usuarioId,
      libro_digital_id: libroDigitalId,
    });

  if (error && error.code !== "23505") {
    throw error;
  }
}

// ==========================================
// ELIMINAR LIBRO DE FAVORITOS
// ==========================================

export async function eliminarFavorito(
  usuarioId: string,
  libroDigitalId: string
): Promise<void> {
  const { error } = await supabase
    .from("favoritos")
    .delete()
    .eq("usuario_id", usuarioId)
    .eq("libro_digital_id", libroDigitalId);

  if (error) {
    throw error;
  }
}

// ==========================================
// MENSAJES DE ERROR
// ==========================================

export function mensajeErrorFavorito(
  error: unknown
): string {
  if (typeof error === "object" && error !== null) {
    if ("code" in error) {
      switch (error.code) {
        case "42501":
          return "No tienes permisos para realizar esta operación.";

        case "23503":
          return "El libro seleccionado ya no está disponible.";

        case "23505":
          return "Este libro ya está en tus favoritos.";
      }
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "No se pudo completar la operación. Inténtalo nuevamente.";
}