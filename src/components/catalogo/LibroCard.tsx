"use client";

import { useState } from "react";
import Image from "next/image";

import {
  BookOpen,
  ImagePlus,
  LoaderCircle,
} from "lucide-react";

import type { LibroCatalogo } from "@/types/catalogo";

interface LibroCardProps {
  libro: LibroCatalogo;
  categoria: string;
  esAdmin: boolean;
  ocupado: boolean;
  subiendo: boolean;
  onUpload: (id: string, archivo: File) => Promise<void>;
}

export default function LibroCard({
  libro,
  categoria,
  esAdmin,
  ocupado,
  subiendo,
  onUpload,
}: LibroCardProps) {
  const [imagenError, setImagenError] = useState(false);

  const disponible =
    libro.cantidad > 0 &&
    libro.estado === "disponible";

  return (
    <article className="flex flex-col overflow-hidden rounded border border-slate-200 bg-white transition hover:shadow-md">

      {/* PORTADA */}

      <div className="flex h-56 items-center justify-center bg-slate-100 p-4">

        {libro.imagenUrl && !imagenError ? (

          <Image
            src={libro.imagenUrl}
            alt={`Portada de ${libro.titulo}`}
            width={180}
            height={220}
            unoptimized
            onError={() => setImagenError(true)}
            className="h-full w-full object-contain"
          />

        ) : (

          <div className="flex h-full w-32 flex-col items-center justify-center rounded bg-emerald-900 p-4 text-center text-white">

            <BookOpen
              size={38}
              className="mb-4 text-emerald-300"
            />

            <span className="line-clamp-3 text-sm font-medium">
              {libro.titulo}
            </span>

            <span className="mt-3 text-[10px] text-emerald-200">
              BIBLIOTECA SMART
            </span>

          </div>

        )}

      </div>

      {/* INFORMACION */}

      <div className="flex flex-1 flex-col p-4">

        <span className="mb-2 text-[11px] text-emerald-700">
          {categoria}
        </span>

        <h2 className="text-[15px] font-semibold text-slate-800">
          {libro.titulo}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {libro.autor}
        </p>

        {libro.descripcion && (
          <p className="mt-3 line-clamp-3 text-xs text-slate-600">
            {libro.descripcion}
          </p>
        )}

        <div className="mt-auto pt-4">

          <span
            className={`inline-block rounded px-2 py-1 text-[11px] ${
              disponible
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {disponible
              ? `${libro.cantidad} disponibles`
              : "No disponible"}
          </span>

        </div>

        {/* SUBIR PORTADA */}

        {esAdmin && (
          <div className="mt-4 border-t border-slate-100 pt-3">

            <label
              className={`flex items-center justify-center gap-2 rounded border border-slate-300 px-3 py-2 text-xs text-emerald-700 ${
                ocupado
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer hover:bg-emerald-50"
              }`}
            >

              {subiendo ? (
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <ImagePlus size={16} />
              )}

              {subiendo
                ? "Subiendo..."
                : libro.portada_url
                  ? "Cambiar portada"
                  : "Subir portada"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={ocupado}
                className="sr-only"
                onChange={(e) => {
                  const archivo = e.target.files?.[0];

                  e.target.value = "";

                  if (archivo) {
                    void onUpload(libro.id, archivo);
                  }
                }}
              />

            </label>

          </div>
        )}

      </div>

    </article>
  );
}