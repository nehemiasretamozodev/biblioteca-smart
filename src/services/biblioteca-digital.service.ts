import { supabase } from "@/lib/supabase";

import type {
  LibroDigital,
  LibroDigitalDatos,
  LibroDigitalRegistro,
  LibroDigitalVista,
} from "@/types/libro-digital";

import { obtenerCategorias } from "@/services/libros.service";

const BUCKET = "libros-pdf";

const MAXIMO_BYTES = 10 * 1024 * 1024;

const DURACION_ENLACE = 900;

const CAMPOS = `
  id,
  titulo,
  autor,
  categoria_id,
  descripcion,
  archivo_path,
  tamano_bytes,
  licencia,
  publicado,
  created_at,
  updated_at
`;

// =============================================
// VALIDAR ARCHIVO PDF
// =============================================

async function validarPDF(archivo: File): Promise<void> {
  if (
    archivo.type !== "application/pdf" ||
    !archivo.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new Error(
      "Solo se permiten archivos en formato PDF."
    );
  }

  if (archivo.size <= 0) {
    throw new Error("El archivo está vacío.");
  }

  if (archivo.size > MAXIMO_BYTES) {
    throw new Error(
      "El archivo PDF no debe superar los 10 MB."
    );
  }

  const encabezado = await archivo
    .slice(0, 5)
    .text();

  if (encabezado !== "%PDF-") {
    throw new Error(
      "El archivo no contiene una cabecera PDF válida."
    );
  }
}

// =============================================
// NORMALIZAR DATOS
// =============================================

function normalizarDatos(
  datos: LibroDigitalDatos
): LibroDigitalDatos {
  const titulo = datos.titulo.trim();
  const autor = datos.autor.trim();
  const licencia = datos.licencia.trim();

  if (!titulo || !autor || !datos.categoria_id || !licencia) {
    throw new Error(
      "Completa todos los campos obligatorios."
    );
  }

  return {
    titulo,
    autor,
    categoria_id: datos.categoria_id,
    descripcion: datos.descripcion?.trim() || null,
    licencia,
  };
}

// =============================================
// OBTENER LIBROS DIGITALES
// =============================================

export async function obtenerLibrosDigitales():
  Promise<LibroDigitalVista[]> {

  const [resultado, categorias] = await Promise.all([
    supabase
      .from("libros_digitales")
      .select(CAMPOS, { count: "exact" })
      .order("created_at", { ascending: false }),

    obtenerCategorias(),
  ]);

  if (resultado.error) {
    throw resultado.error;
  }

  const libros =
    (resultado.data ?? []) as LibroDigital[];

  if (
    resultado.count !== null &&
    resultado.count > libros.length
  ) {
    throw new Error(
      "El catálogo supera el límite de consulta. Se requiere paginación."
    );
  }

  const mapaCategorias = new Map(
    categorias.map((categoria) => [
      categoria.id,
      categoria.nombre,
    ])
  );

  return libros.map((libro) => ({
    ...libro,
    categoriaNombre:
      mapaCategorias.get(libro.categoria_id) ??
      "Sin categoría",
  }));
}

// =============================================
// REGISTRAR LIBRO DIGITAL
// =============================================

export async function registrarLibroDigital(
  datos: LibroDigitalRegistro
): Promise<string> {

  await validarPDF(datos.archivo);

  const datosNormalizados = normalizarDatos(datos);

  const id = crypto.randomUUID();

  const ruta = `${id}/libro.pdf`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(ruta, datos.archivo, {
      contentType: "application/pdf",
      cacheControl: "0",
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data, error: insertError } = await supabase
    .from("libros_digitales")
    .insert({
      id,
      ...datosNormalizados,
      archivo_path: ruta,
      tamano_bytes: datos.archivo.size,
      publicado: false,
    })
    .select("id")
    .single();

  if (insertError) {

    // Comprobar si el registro llegó a guardarse
    // antes de intentar eliminar el archivo.

    const comprobacion = await supabase
      .from("libros_digitales")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (comprobacion.error) {
      throw new Error(
        "No se pudo verificar el registro. Revisa el catálogo antes de repetir la operación."
      );
    }

    if (comprobacion.data) {
      return id;
    }

    const { error: limpiezaError } =
      await supabase.storage
        .from(BUCKET)
        .remove([ruta]);

    if (limpiezaError) {
      throw new Error(
        "No se pudo registrar el libro ni limpiar el archivo. Se requiere revisión administrativa."
      );
    }

    throw insertError;
  }

  return data.id;
}

// =============================================
// ACTUALIZAR INFORMACIÓN DEL LIBRO
// =============================================

export async function actualizarLibroDigital(
  id: string,
  datos: LibroDigitalDatos
): Promise<void> {

  const datosNormalizados = normalizarDatos(datos);

  const { error } = await supabase
    .from("libros_digitales")
    .update(datosNormalizados)
    .eq("id", id)
    .select("id")
    .single();

  if (error) {
    throw error;
  }
}

// =============================================
// PUBLICAR O DESPUBLICAR LIBRO
// =============================================

export async function cambiarPublicacionLibroDigital(
  id: string,
  publicado: boolean
): Promise<void> {

  const { error } = await supabase
    .from("libros_digitales")
    .update({ publicado })
    .eq("id", id)
    .select("id")
    .single();

  if (error) {
    throw error;
  }
}

// =============================================
// GENERAR ENLACE TEMPORAL DE LECTURA
// =============================================

export async function obtenerUrlLectura(
  id: string
): Promise<string> {

  const { data: libro, error: libroError } =
    await supabase
      .from("libros_digitales")
      .select("archivo_path")
      .eq("id", id)
      .single();

  if (libroError) {
    throw libroError;
  }

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(
      libro.archivo_path,
      DURACION_ENLACE
    );

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

// =============================================
// ELIMINAR LIBRO DIGITAL
// =============================================

export async function eliminarLibroDigital(
  id: string
): Promise<void> {

  // Primero se despublica para evitar nuevas
  // solicitudes de lectura durante la eliminación.

  const { data: libro, error: consultaError } =
    await supabase
      .from("libros_digitales")
      .update({ publicado: false })
      .eq("id", id)
      .select("id, archivo_path")
      .single();

  if (consultaError) {
    throw consultaError;
  }

  const { error: storageError } =
    await supabase.storage
      .from(BUCKET)
      .remove([libro.archivo_path]);

  if (storageError) {
    throw new Error(
      "No se pudo eliminar el PDF. El libro permanece como borrador."
    );
  }

  const { error: deleteError } = await supabase
    .from("libros_digitales")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (deleteError) {
    throw new Error(
      "El PDF fue eliminado, pero falta eliminar su registro."
    );
  }
}