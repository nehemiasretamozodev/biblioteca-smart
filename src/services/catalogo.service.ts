import { supabase } from "@/lib/supabase";

import type { LibroCatalogo } from "@/types/catalogo";

const BUCKET = "portadas-libros";

export const TAMANO_MAXIMO = 2 * 1024 * 1024;

export const TIPOS_PERMITIDOS = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// ==========================================
// OBTENER CATALOGO
// ==========================================

export async function obtenerCatalogo(): Promise<LibroCatalogo[]> {
  const { data, error, count } = await supabase
    .from("libros")
    .select(
      "id,titulo,autor,isbn,categoria_id,cantidad,descripcion,estado,portada_url",
      { count: "exact" }
    )
    .order("titulo");

  if (error) throw error;

  if (count !== null && (data?.length ?? 0) < count) {
    throw new Error("El catálogo requiere paginación.");
  }

  const libros = (data || []) as Omit<
    LibroCatalogo,
    "imagenUrl"
  >[];

  return Promise.all(
    libros.map(async (libro) => {
      let imagenUrl: string | null = null;

      if (libro.portada_url) {
        const { data: imagen, error: imagenError } =
          await supabase.storage
            .from(BUCKET)
            .createSignedUrl(libro.portada_url, 3600);

        if (!imagenError && imagen) {
          imagenUrl = imagen.signedUrl;
        }
      }

      return {
        ...libro,
        imagenUrl,
      };
    })
  );
}

// ==========================================
// SUBIR O ACTUALIZAR PORTADA
// ==========================================

export async function subirPortada(
  libroId: string,
  archivo: File
) {
  if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
    throw new Error(
      "Selecciona una imagen JPG, PNG o WEBP."
    );
  }

  if (
    archivo.size === 0 ||
    archivo.size > TAMANO_MAXIMO
  ) {
    throw new Error(
      "La imagen debe tener un tamaño máximo de 2 MB."
    );
  }

  const ruta = `${libroId}/portada`;

  const { error: storageError } =
    await supabase.storage
      .from(BUCKET)
      .upload(ruta, archivo, {
        cacheControl: "0",
        contentType: archivo.type,
        upsert: true,
      });

  if (storageError) {
    throw new Error(
      "No se pudo subir la portada. Verifica los permisos y el archivo."
    );
  }

  const { error: databaseError } = await supabase
    .from("libros")
    .update({
      portada_url: ruta,
    })
    .eq("id", libroId)
    .select("id")
    .single();

  if (databaseError) {
    throw new Error(
      "La imagen se subió, pero no se pudo asociar al libro. Intenta nuevamente."
    );
  }
}