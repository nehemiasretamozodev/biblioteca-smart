"use client";
import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import {
  BookOpen,
  X,
  Maximize,
  Minimize,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  PanelLeft,
  Moon,
  Sun,
  Minus,
  Plus,
} from "lucide-react";
import type { LibroDigitalVista } from "@/types/libro-digital";
import { leerPagina, guardarPagina } from "./progreso";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface Props {
  libro: LibroDigitalVista;
  usuarioId: string;
  url: string;
  renovando?: boolean;
  error?: string;
  onCerrar: () => void;
  onRenovar: () => Promise<void>;
}

const boton =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md p-2.5 text-xs font-medium hover:bg-emerald-600/15 focus-visible:outline-emerald-500 disabled:opacity-40";
const carga = (
  <div
    role="status"
    className="m-auto flex items-center justify-center gap-2 p-4 text-sm"
  >
    <LoaderCircle className="animate-spin text-emerald-500" size={20} />
    Cargando PDF…
  </div>
);

function Miniatura({
  numero,
  actual,
  ir,
}: {
  numero: number;
  actual: boolean;
  ir: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [visible, mostrar] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const observador = new IntersectionObserver(
      ([entrada]) => mostrar(entrada.isIntersecting),
      { root: el.parentElement, rootMargin: "180px" },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);
  useEffect(() => {
    if (actual) ref.current?.scrollIntoView({ block: "nearest" });
  }, [actual]);
  return (
    <button
      ref={ref}
      type="button"
      aria-label={"Página " + numero}
      aria-current={actual ? "page" : undefined}
      onClick={ir}
      className={
        "mb-2 flex h-36 w-28 flex-col items-center justify-center gap-1 rounded-lg border-2 text-xs " +
        (actual
          ? "border-emerald-500 bg-emerald-500/10"
          : "border-transparent hover:border-slate-400")
      }
    >
      <span className="flex h-28 w-24 items-center justify-center overflow-hidden [&_canvas]:max-h-28 [&_canvas]:object-contain">
        {visible && (
          <Page
            pageNumber={numero}
            width={88}
            devicePixelRatio={1}
            renderAnnotationLayer={false}
            renderTextLayer={false}
            loading={null}
            error="Sin vista"
          />
        )}
      </span>
      {numero}
    </button>
  );
}

export default function VisorPDF({
  libro,
  usuarioId,
  url,
  renovando,
  error,
  onCerrar,
  onRenovar,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const visor = useRef<HTMLDivElement>(null);
  const [contenedor, setContenedor] = useState<HTMLDivElement | null>(null);
  const [pagina, ir] = useState(() => leerPagina(usuarioId, libro.id));
  const [total, setTotal] = useState(0);
  const [ancho, setAncho] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [panel, setPanel] = useState(false);
  const [oscuro, setOscuro] = useState(false);
  const [completa, setCompleta] = useState(false);
  const [expandido, expandir] = useState(false);
  const [errorRender, setErrorRender] = useState(false);
  const [guardado, setGuardado] = useState(true);
  const [intento, reintentar] = useState(0);
  useEffect(() => {
    const modal = dialog.current!;
    const anterior = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = "hidden";
    const actualizar = () =>
      setCompleta(document.fullscreenElement === visor.current);
    document.addEventListener("fullscreenchange", actualizar);
    return () => {
      document.removeEventListener("fullscreenchange", actualizar);
      modal.close();
      document.body.style.overflow = anterior;
    };
  }, []);
  useEffect(() => {
    if (!contenedor) return;
    const observer = new ResizeObserver(([entry]) =>
      setAncho(Math.floor(entry.contentRect.width)),
    );
    observer.observe(contenedor);
    return () => observer.disconnect();
  }, [contenedor]);
  useEffect(() => {
    contenedor?.scrollTo(0, 0);
  }, [contenedor, pagina]);
  async function pantalla() {
    if (expandido) {
      expandir(false);
      return;
    }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await visor.current!.requestFullscreen();
    } catch {
      expandir(true);
    }
  }
  function navegar(n: number) {
    if (Number.isInteger(n) && n >= 1 && n <= total) {
      ir(n);
      if (window.innerWidth < 768) setPanel(false);
    }
  }
  const fondo = oscuro
    ? "bg-slate-900 text-slate-100 border-slate-700"
    : "bg-white text-slate-700 border-slate-200";
  const fallo = (
    <div role="alert" className="m-auto p-4 text-center text-sm">
      <p>No se pudo abrir el PDF. Comprueba tu conexión o renueva el acceso.</p>
      <button
        className="mt-3 rounded-md bg-emerald-700 px-4 py-2 text-white"
        disabled={renovando}
        onClick={() => void renovar()}
      >
        Reintentar
      </button>
    </div>
  );
  async function renovar() {
    setErrorRender(false);
    await onRenovar();
    reintentar((i) => i + 1);
  }
  const anchoPagina = Math.max(
    1,
    Math.round((Math.min(ancho, 960) * zoom) / 100),
  );
  return (
    <dialog
      ref={dialog}
      aria-labelledby="visor-pdf-titulo"
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      className={
        "fixed inset-0 m-auto max-h-none overflow-hidden p-0 shadow-2xl backdrop:bg-slate-950/70 " +
        (expandido
          ? "h-dvh w-screen max-w-none"
          : "h-[95dvh] w-[96vw] max-w-[1600px] rounded-xl")
      }
    >
      <div
        ref={visor}
        className={"flex h-full min-h-0 flex-col " + fondo}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLInputElement) return;
          if (e.key === "ArrowRight") navegar(pagina + 1);
          if (e.key === "ArrowLeft") navegar(pagina - 1);
        }}
      >
        <header className="flex items-center gap-1 border-b border-inherit px-2 py-2 sm:gap-3 sm:px-5">
          <BookOpen
            className="hidden shrink-0 rounded-lg bg-emerald-50 p-2 text-emerald-700 sm:block"
            size={42}
          />
          <div className="min-w-0 flex-1">
            <h2
              id="visor-pdf-titulo"
              className="truncate text-sm font-semibold sm:text-lg"
            >
              {libro.titulo}
            </h2>
            <p className="truncate text-xs opacity-75">
              {libro.autor} · {libro.categoriaNombre}
            </p>
          </div>
          <button
            className={boton}
            title="Renovar acceso"
            disabled={renovando}
            onClick={() => void renovar()}
          >
            <RefreshCw size={17} className={renovando ? "animate-spin" : ""} />
            <span className="hidden lg:inline">Renovar acceso</span>
          </button>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir PDF"
              className={
                boton + " bg-emerald-700 text-white hover:bg-emerald-800"
              }
            >
              <ExternalLink size={17} />
              <span className="hidden sm:inline">Abrir PDF</span>
            </a>
          )}
          <button className={boton} title="Cerrar visor" onClick={onCerrar}>
            <X size={20} />
          </button>
        </header>
        <div
          className={
            "flex flex-wrap items-center justify-between gap-1 border-b border-inherit px-1 py-1 sm:px-4 " +
            (oscuro ? "bg-slate-800" : "bg-slate-50")
          }
        >
          <button
            className={boton}
            title="Miniaturas"
            aria-pressed={panel}
            disabled={!total}
            onClick={() => setPanel(!panel)}
          >
            <PanelLeft size={18} />
            <span className="hidden lg:inline">Miniaturas</span>
          </button>
          <div className="flex items-center text-sm">
            <button
              title="Página anterior"
              className={boton}
              disabled={pagina <= 1}
              onClick={() => navegar(pagina - 1)}
            >
              <ChevronLeft size={19} />
            </button>
            <input
              key={pagina}
              aria-label="Número de página"
              inputMode="numeric"
              defaultValue={pagina}
              className="w-12 rounded-md border border-slate-400 bg-transparent py-1 text-center"
              onFocus={(e) => e.target.select()}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              onBlur={(e) => {
                const n = Number(e.target.value);
                e.target.value = String(pagina);
                navegar(n);
              }}
            />
            <span className="ml-2">/ {total || "…"}</span>
            <button
              title="Página siguiente"
              className={boton}
              disabled={pagina >= total}
              onClick={() => navegar(pagina + 1)}
            >
              <ChevronRight size={19} />
            </button>
          </div>
          <div className="flex items-center max-sm:order-last max-sm:w-full max-sm:justify-center">
            <button
              title="Reducir zoom"
              className={boton}
              disabled={zoom <= 50}
              onClick={() => setZoom(zoom - 25)}
            >
              <Minus size={17} />
            </button>
            <button
              className={boton}
              title="Ajustar al ancho"
              onClick={() => setZoom(100)}
            >
              {zoom}%
            </button>
            <button
              title="Aumentar zoom"
              className={boton}
              disabled={zoom >= 300}
              onClick={() => setZoom(zoom + 25)}
            >
              <Plus size={17} />
            </button>
          </div>
          <div className="flex">
            <button
              className={boton}
              title={oscuro ? "Modo claro" : "Modo oscuro"}
              onClick={() => setOscuro(!oscuro)}
            >
              {oscuro ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className={boton}
              title={
                completa || expandido
                  ? "Salir de pantalla completa"
                  : "Pantalla completa"
              }
              onClick={() => void pantalla()}
            >
              {completa || expandido ? (
                <Minimize size={18} />
              ) : (
                <Maximize size={18} />
              )}
            </button>
          </div>
        </div>
        {(error || !guardado) && (
          <p
            role="alert"
            className="bg-red-50 p-2 text-center text-xs text-red-700"
          >
            {error || "No se pudo guardar la página en este navegador."}
          </p>
        )}
        <div
          className={
            "relative min-h-0 flex-1 " +
            (oscuro ? "bg-slate-950" : "bg-slate-200")
          }
        >
          {url && !errorRender ? (
            <Document
              suspense={false}
              key={url + intento}
              file={url}
              className="flex h-full"
              loading={carga}
              error={fallo}
              onLoadSuccess={({ numPages }) => {
                setTotal(numPages);
                ir((n) => Math.min(n, numPages));
              }}
            >
              {panel && (
                <aside
                  aria-label="Miniaturas"
                  className={
                    "z-10 h-full overflow-y-auto border-r p-2 max-md:absolute max-md:left-0 max-md:shadow-xl md:shrink-0 " +
                    fondo
                  }
                >
                  {Array.from({ length: total }, (_, i) => (
                    <Miniatura
                      key={i}
                      numero={i + 1}
                      actual={pagina === i + 1}
                      ir={() => navegar(i + 1)}
                    />
                  ))}
                </aside>
              )}
              <div
                ref={setContenedor}
                className="min-w-0 flex-1 overflow-auto p-2 sm:p-4"
              >
                {ancho > 0 && total > 0 && (
                  <Page
                    key={pagina}
                    pageNumber={pagina}
                    width={anchoPagina}
                    devicePixelRatio={Math.min(
                      window.devicePixelRatio,
                      2,
                      3500 / anchoPagina,
                    )}
                    className={
                      "mx-auto w-fit shadow-lg " +
                      (oscuro ? "invert hue-rotate-180" : "")
                    }
                    renderAnnotationLayer={false}
                    loading={carga}
                    error={fallo}
                    onRenderError={() => setErrorRender(true)}
                    onRenderSuccess={() => {
                      setGuardado(guardarPagina(usuarioId, libro.id, pagina));
                    }}
                  />
                )}
              </div>
            </Document>
          ) : (
            fallo
          )}
          {renovando && (
            <div
              role="status"
              className="absolute inset-0 z-20 grid place-items-center bg-slate-950/70 text-sm text-white"
            >
              Renovando acceso…
            </div>
          )}
        </div>
        <footer className="hidden items-center justify-between gap-3 border-t border-inherit px-5 py-2 text-xs sm:flex">
          <span className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-600" />
            Acceso mediante enlace temporal
          </span>
          <span className="truncate">Licencia: {libro.licencia}</span>
          <span className="shrink-0">
            {(libro.tamano_bytes / 1048576).toFixed(2)} MB
          </span>
        </footer>
      </div>
    </dialog>
  );
}
