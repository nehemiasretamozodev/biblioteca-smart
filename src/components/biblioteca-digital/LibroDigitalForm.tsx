    "use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
  BookOpen,
  UploadCloud,
  FileText,
  LoaderCircle,
  AlertCircle,
  Save,
  X,
  ShieldCheck,
} from "lucide-react";

import type { Categoria } from "@/types/libro";

import type {
  LibroDigital,
  LibroDigitalDatos,
  LibroDigitalRegistro,
} from "@/types/libro-digital";

interface Props {
  categorias: Categoria[];
  libro?: LibroDigital | null;
  onRegistrar: (datos: LibroDigitalRegistro) => Promise<void>;
  onActualizar: (
    id: string,
    datos: LibroDigitalDatos
  ) => Promise<void>;
  onCancelar: () => void;
}

const inputClass =
  "h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:opacity-60";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

export default function LibroDigitalForm({
  categorias,
  libro,
  onRegistrar,
  onActualizar,
  onCancelar,
}: Props) {
  const [titulo, setTitulo] = useState(libro?.titulo ?? "");
  const [autor, setAutor] = useState(libro?.autor ?? "");
  const [categoriaId, setCategoriaId] = useState(
    libro?.categoria_id ?? ""
  );
  const [descripcion, setDescripcion] = useState(
    libro?.descripcion ?? ""
  );
  const [licencia, setLicencia] = useState(
    libro?.licencia ?? ""
  );

  const [archivo, setArchivo] = useState<File | null>(null);
  const [autorizado, setAutorizado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const editando = Boolean(libro);

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (guardando) return;

    setError("");

    if (
      !titulo.trim() ||
      !autor.trim() ||
      !categoriaId ||
      !licencia.trim()
    ) {
      setError("Completa todos los campos obligatorios.");
      return;
    }

    if (!autorizado) {
      setError(
        "Debes confirmar que tienes autorización para publicar este libro."
      );
      return;
    }

    if (!editando && !archivo) {
      setError("Selecciona un archivo PDF.");
      return;
    }

    if (archivo) {
      if (
        archivo.type !== "application/pdf" ||
        !archivo.name.toLowerCase().endsWith(".pdf")
      ) {
        setError("Solo se permiten archivos PDF.");
        return;
      }

      if (
        archivo.size <= 0 ||
        archivo.size > 10 * 1024 * 1024
      ) {
        setError(
          "El archivo debe tener contenido y no superar los 10 MB."
        );
        return;
      }
    }

    const datos: LibroDigitalDatos = {
      titulo: titulo.trim(),
      autor: autor.trim(),
      categoria_id: categoriaId,
      descripcion: descripcion.trim() || null,
      licencia: licencia.trim(),
    };

    setGuardando(true);

    try {
      if (libro) {
        await onActualizar(libro.id, datos);
      } else if (archivo) {
        await onRegistrar({
          ...datos,
          archivo,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar el libro digital."
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">

      {/* ENCABEZADO */}

      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <BookOpen size={21} />
          </div>

          <div>

            <h2 className="text-lg font-semibold text-slate-800">
              {editando
                ? "Editar libro digital"
                : "Registrar libro digital"}
            </h2>

            <p className="text-xs text-slate-500">
              Completa la información bibliográfica.
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={onCancelar}
          disabled={guardando}
          aria-label="Cerrar formulario"
          className="rounded-md p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
        >
          <X size={20} />
        </button>

      </header>

      {/* FORMULARIO */}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 p-6"
      >

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          {/* TÍTULO */}

          <div>

            <label htmlFor="digital-titulo" className={labelClass}>
              Título del libro *
            </label>

            <input
              id="digital-titulo"
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Fundamentos de programación"
              maxLength={250}
              required
              disabled={guardando}
              className={inputClass}
            />

          </div>

          {/* AUTOR */}

          <div>

            <label htmlFor="digital-autor" className={labelClass}>
              Autor *
            </label>

            <input
              id="digital-autor"
              type="text"
              value={autor}
              onChange={(e) => setAutor(e.target.value)}
              placeholder="Nombre del autor"
              maxLength={200}
              required
              disabled={guardando}
              className={inputClass}
            />

          </div>

          {/* CATEGORÍA */}

          <div>

            <label htmlFor="digital-categoria" className={labelClass}>
              Categoría *
            </label>

            <select
              id="digital-categoria"
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              required
              disabled={guardando}
              className={inputClass}
            >

              <option value="">
                Selecciona una categoría
              </option>

              {categorias.map((categoria) => (
                <option
                  key={categoria.id}
                  value={categoria.id}
                >
                  {categoria.nombre}
                </option>
              ))}

            </select>

          </div>

          {/* LICENCIA */}

          <div>

            <label htmlFor="digital-licencia" className={labelClass}>
              Licencia o autorización *
            </label>

            <input
              id="digital-licencia"
              type="text"
              value={licencia}
              onChange={(e) => setLicencia(e.target.value)}
              placeholder="Ej. CC BY 4.0, dominio público"
              maxLength={250}
              required
              disabled={guardando}
              className={inputClass}
            />

          </div>

        </div>

        {/* DESCRIPCIÓN */}

        <div>

          <label htmlFor="digital-descripcion" className={labelClass}>
            Descripción
          </label>

          <textarea
            id="digital-descripcion"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Escribe una breve descripción del contenido..."
            rows={4}
            maxLength={3000}
            disabled={guardando}
            className="w-full resize-y rounded-md border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
          />

        </div>

        {/* ARCHIVO PDF */}

        {!editando && (

          <div>

            <label
              htmlFor="digital-archivo"
              className={labelClass}
            >
              Archivo PDF *
            </label>

            <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">

              <UploadCloud
                size={38}
                className="mx-auto mb-3 text-emerald-600"
              />

              <p className="text-sm font-medium text-slate-700">
                Selecciona el archivo del libro digital
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Formato PDF · Tamaño máximo 10 MB
              </p>

              <input
                id="digital-archivo"
                type="file"
                accept=".pdf,application/pdf"
                disabled={guardando}
                onChange={(e) => {
                  setArchivo(e.target.files?.[0] ?? null);
                  setError("");
                }}
                className="mt-4 max-w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-emerald-700"
              />

            </div>

            {archivo && (

              <div className="mt-3 flex items-center gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-3">

                <FileText
                  size={24}
                  className="shrink-0 text-emerald-700"
                />

                <div className="min-w-0">

                  <p className="truncate text-sm font-medium text-emerald-800">
                    {archivo.name}
                  </p>

                  <p className="text-xs text-emerald-700">
                    {(archivo.size / (1024 * 1024)).toFixed(2)} MB
                  </p>

                </div>

              </div>

            )}

          </div>

        )}

        {/* AUTORIZACIÓN */}

        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">

          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-800">

            <ShieldCheck size={19} />

            Derechos de publicación

          </div>

          <label className="flex cursor-pointer items-start gap-3">

            <input
              type="checkbox"
              checked={autorizado}
              onChange={(e) => setAutorizado(e.target.checked)}
              required
              disabled={guardando}
              className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
            />

            <span className="text-sm leading-relaxed text-emerald-800">
              Confirmo que este libro es de dominio público,
              cuenta con una licencia compatible o tengo
              autorización para distribuirlo digitalmente.
            </span>

          </label>

        </div>

        {/* MENSAJE DE ERROR */}

        {error && (

          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >

            <AlertCircle size={18} className="shrink-0" />

            <span>{error}</span>

          </div>

        )}

        {/* BOTONES */}

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">

          <button
            type="button"
            onClick={onCancelar}
            disabled={guardando}
            className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={guardando}
            className="flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {guardando ? (

              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
                {editando ? "Guardando..." : "Subiendo PDF..."}
              </>

            ) : (

              <>
                <Save size={17} />
                {editando
                  ? "Guardar cambios"
                  : "Registrar libro digital"}
              </>

            )}

          </button>

        </div>

      </form>

    </section>
  );
}