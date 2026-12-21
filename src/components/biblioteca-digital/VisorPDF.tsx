"use client";

import { useEffect, useRef } from "react";

import {
  BookOpen,
  X,
  Maximize,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  FileText,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type {
  LibroDigitalVista,
} from "@/types/libro-digital";

interface Props {
  libro: LibroDigitalVista;
  url: string;
  renovando?: boolean;
  error?: string;
  onCerrar: () => void;
  onRenovar: () => Promise<void>;
}

export default function VisorPDF({
  libro,
  url,
  renovando = false,
  error = "",
  onCerrar,
  onRenovar,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const visorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const overflowAnterior =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        overflowAnterior;
    };
  }, []);

  async function pantallaCompleta() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await visorRef.current?.requestFullscreen();
      }
    } catch {
      window.alert(
        "La pantalla completa no está disponible en este navegador."
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="visor-pdf-titulo"
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      className="fixed inset-0 m-auto h-[95dvh] max-h-none w-[96vw] max-w-[1600px] overflow-hidden rounded-xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/70"
    >

      <div
        ref={visorRef}
        className="flex h-full min-h-0 flex-col bg-white"
      >

        {/* ENCABEZADO */}

        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">

              <BookOpen size={24} />

            </div>

            <div className="min-w-0">

              <h2
                id="visor-pdf-titulo"
                className="truncate text-lg font-semibold text-slate-800"
              >
                {libro.titulo}
              </h2>

              <p className="truncate text-xs text-slate-500">
                {libro.autor} · {libro.categoriaNombre}
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar visor"
            title="Cerrar visor"
            className="shrink-0 rounded-md p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >

            <X size={23} />

          </button>

        </header>

        {/* BARRA DE HERRAMIENTAS */}

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">

          <div className="flex flex-wrap items-center gap-3">

            <span className="flex items-center gap-2 rounded-md border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">

              <FileText size={15} />

              Documento PDF

            </span>

            <span className="text-xs text-slate-500">

              {(libro.tamano_bytes / (1024 * 1024)).toFixed(2)} MB

            </span>

          </div>

          <div className="flex flex-wrap items-center gap-2">

            {/* RENOVAR ENLACE */}

            <button
              type="button"
              onClick={() => void onRenovar()}
              disabled={renovando}
              className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >

              {renovando ? (

                <LoaderCircle
                  size={15}
                  className="animate-spin"
                />

              ) : (

                <RefreshCw size={15} />

              )}

              {renovando
                ? "Renovando..."
                : "Renovar acceso"}

            </button>

            {/* PANTALLA COMPLETA */}

            <button
              type="button"
              onClick={() => void pantallaCompleta()}
              className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
            >

              <Maximize size={15} />

              Pantalla completa

            </button>

            {/* ABRIR EN OTRA PESTAÑA */}

            {url && (

              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-md bg-[#047857] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#064E3B]"
              >

                <ExternalLink size={15} />

                Abrir PDF

              </a>

            )}

          </div>

        </div>

        {/* MENSAJE DE ERROR */}

        {error && (

          <div
            role="alert"
            className="flex shrink-0 items-start gap-2 border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700"
          >

            <AlertCircle
              size={18}
              className="shrink-0"
            />

            <span>{error}</span>

          </div>

        )}

        {/* VISOR DEL DOCUMENTO */}

        <div className="relative min-h-0 flex-1 bg-[#525659]">

          {url ? (

            <iframe
              key={url}
              src={url}
              title={`Lectura de ${libro.titulo}`}
              referrerPolicy="no-referrer"
              className="h-full w-full border-0"
            />

          ) : (

            <div className="flex h-full flex-col items-center justify-center gap-4 px-5 text-center text-white">

              <FileText size={48} />

              <p className="text-sm">
                No se encuentra disponible el documento.
              </p>

              <button
                type="button"
                disabled={renovando}
                onClick={() => void onRenovar()}
                className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
              >
                Intentar nuevamente
              </button>

            </div>

          )}

          {renovando && (

            <div
              role="status"
              className="absolute inset-0 flex items-center justify-center bg-slate-900/60"
            >

              <div className="flex items-center gap-3 rounded-lg bg-white px-5 py-4 text-sm text-slate-700 shadow-lg">

                <LoaderCircle
                  size={22}
                  className="animate-spin text-emerald-600"
                />

                Renovando acceso al documento...

              </div>

            </div>

          )}

        </div>

        {/* PIE DEL VISOR */}

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-3">

          <div className="flex items-center gap-2 text-xs text-slate-600">

            <ShieldCheck
              size={16}
              className="shrink-0 text-emerald-600"
            />

            Acceso mediante enlace temporal

          </div>

          <span className="break-all text-xs text-slate-500">

            Licencia: {libro.licencia}

          </span>

          <span className="text-xs text-slate-400">

            Biblioteca Smart v2.0

          </span>

        </footer>

      </div>

    </dialog>
  );
}