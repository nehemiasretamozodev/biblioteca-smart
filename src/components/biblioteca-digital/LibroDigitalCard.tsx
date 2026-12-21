"use client";

import {
  BookOpen,
  FileText,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  HardDrive,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import FavoritoButton from "@/components/favoritos/FavoritoButton";

import type {
  LibroDigitalVista,
} from "@/types/libro-digital";

interface Props {
  libro: LibroDigitalVista;
  esAdmin: boolean;
  ocupado?: boolean;
  pagina?: number;

  favorito?: boolean;
  cargandoFavorito?: boolean;
  favoritoDeshabilitado?: boolean;

  onFavorito?: (
    libro: LibroDigitalVista
  ) => void | Promise<void>;

  onLeer: (libro: LibroDigitalVista) => void;
  onEditar: (libro: LibroDigitalVista) => void;
  onPublicar: (libro: LibroDigitalVista) => void;
  onEliminar: (libro: LibroDigitalVista) => void;
}

export default function LibroDigitalCard({
  libro,
  esAdmin,
  ocupado = false,
  pagina = 1,

  favorito = false,
  cargandoFavorito = false,
  favoritoDeshabilitado = false,
  onFavorito,

  onLeer,
  onEditar,
  onPublicar,
  onEliminar,
}: Props) {

  const tamanoMB = (
    libro.tamano_bytes / (1024 * 1024)
  ).toFixed(2);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

      {/* PORTADA DIGITAL */}

      <div className="relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-[#064E3B] to-[#059669]">

        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/5" />

        <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-white/5" />

        <div className="relative flex flex-col items-center gap-3 text-white">

          <BookOpen size={58} strokeWidth={1.3} />

          <span className="text-[11px] font-medium tracking-[3px] text-emerald-100">
            BIBLIOTECA DIGITAL
          </span>

        </div>

        {/* FORMATO */}

        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 text-[11px] font-medium text-white">

          <FileText size={13} />

          PDF

        </span>

        {/* ESTADO */}

        {esAdmin && (

          <span
            className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              libro.publicado
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >

            {libro.publicado
              ? "Publicado"
              : "Borrador"}

          </span>

        )}

      </div>

      {/* INFORMACIÓN DEL LIBRO */}

      <div className="flex flex-1 flex-col p-5">

        {/* CATEGORÍA Y FAVORITOS */}

        <div className="mb-3 flex items-center justify-between gap-2">

          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">

            {libro.categoriaNombre}

          </span>

          {libro.publicado && onFavorito && (

            <FavoritoButton
              favorito={favorito}
              cargando={cargandoFavorito}
              disabled={
                ocupado || favoritoDeshabilitado
              }
              onClick={() => onFavorito(libro)}
            />

          )}

        </div>

        {/* TÍTULO */}

        <h2
          title={libro.titulo}
          className="line-clamp-2 break-words text-lg font-semibold leading-snug text-slate-800"
        >

          {libro.titulo}

        </h2>

        {/* AUTOR */}

        <p className="mt-1 break-words text-sm text-slate-500">

          {libro.autor}

        </p>

        {/* DESCRIPCIÓN */}

        <p className="mt-4 line-clamp-3 min-h-[60px] break-words text-sm leading-relaxed text-slate-600">

          {libro.descripcion ||
            "Este libro digital no cuenta con una descripción."}

        </p>

        {/* DATOS DEL ARCHIVO */}

        <div className="mt-4 space-y-2 rounded-md border border-slate-100 bg-slate-50 p-3">

          <div className="flex items-center gap-2 text-xs text-slate-600">

            <HardDrive
              size={15}
              className="shrink-0 text-slate-400"
            />

            Tamaño: {tamanoMB} MB

          </div>

          <div className="flex items-start gap-2 text-xs text-slate-600">

            <ShieldCheck
              size={15}
              className="shrink-0 text-emerald-600"
            />

            <span className="break-all">
              {libro.licencia}
            </span>

          </div>

        </div>

        {/* BOTÓN DE LECTURA */}

        <div className="mt-auto pt-5">

          {(libro.publicado || esAdmin) && (

            <button
              type="button"
              disabled={ocupado}
              onClick={() => onLeer(libro)}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#047857] text-sm font-medium text-white transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:opacity-60"
            >

              {ocupado ? (

                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />

              ) : (

                <BookOpen size={17} />

              )}

              {pagina > 1
                ? `Continuar leyendo · pág. ${pagina}`
                : libro.publicado
                  ? "Leer PDF"
                  : "Vista previa"}

            </button>

          )}

          {/* CONTROLES ADMINISTRATIVOS */}

          {esAdmin && (

            <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">

              <button
                type="button"
                disabled={ocupado}
                onClick={() => onPublicar(libro)}
                className={`flex h-9 w-full items-center justify-center gap-2 rounded-md border text-xs font-medium transition disabled:opacity-50 ${
                  libro.publicado
                    ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >

                {libro.publicado ? (

                  <>
                    <EyeOff size={15} />
                    Despublicar
                  </>

                ) : (

                  <>
                    <Eye size={15} />
                    Publicar libro
                  </>

                )}

              </button>

              <div className="grid grid-cols-2 gap-2">

                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => onEditar(libro)}
                  className="flex h-9 items-center justify-center gap-2 rounded-md border border-slate-300 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >

                  <Pencil size={14} />

                  Editar

                </button>

                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => onEliminar(libro)}
                  className="flex h-9 items-center justify-center gap-2 rounded-md border border-red-200 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >

                  <Trash2 size={14} />

                  Eliminar

                </button>

              </div>

            </div>

          )}

        </div>

      </div>

    </article>
  );
}