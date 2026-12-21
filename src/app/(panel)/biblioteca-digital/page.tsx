"use client";

import { useEffect, useState } from "react";

import {
  Library,
  BookOpen,
  BookMarked,
  FileText,
  Plus,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  X,
  HardDrive,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import { obtenerCategorias } from "@/services/libros.service";

import {
  obtenerLibrosDigitales,
  registrarLibroDigital,
  actualizarLibroDigital,
  cambiarPublicacionLibroDigital,
  eliminarLibroDigital,
  obtenerUrlLectura,
} from "@/services/biblioteca-digital.service";

import LibroDigitalForm from "@/components/biblioteca-digital/LibroDigitalForm";

import LibroDigitalCard from "@/components/biblioteca-digital/LibroDigitalCard";

import dynamic from "next/dynamic";
import { leerPagina } from "@/components/biblioteca-digital/progreso";

const VisorPDF = dynamic(() => import("@/components/biblioteca-digital/VisorPDF"), {
  ssr: false,
  loading: () => <div role="status" className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 text-white">Cargando lector…</div>,
});

import type { Categoria } from "@/types/libro";

import type {
  LibroDigitalVista,
  LibroDigitalDatos,
  LibroDigitalRegistro,
} from "@/types/libro-digital";

type FiltroEstado =
  | "todos"
  | "publicados"
  | "borradores";

interface VisorDatos {
  usuarioId: string;
  libro: LibroDigitalVista;
  url: string;
}

function mensajeError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Ocurrió un error inesperado.";
}

export default function BibliotecaDigitalPage() {

  // =============================================
  // AUTENTICACIÓN
  // =============================================

  const { usuario } = useAuth();

  const esAdmin =
    usuario?.rol === "Bibliotecario";

  // =============================================
  // ESTADOS PRINCIPALES
  // =============================================

  const [libros, setLibros] =
    useState<LibroDigitalVista[]>([]);

  const [categorias, setCategorias] =
    useState<Categoria[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] =
    useState("");

  const [mensaje, setMensaje] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  // =============================================
  // FILTROS
  // =============================================

  const [busqueda, setBusqueda] =
    useState("");

  const [categoriaFiltro, setCategoriaFiltro] =
    useState("");

  const [estadoFiltro, setEstadoFiltro] =
    useState<FiltroEstado>("todos");

  // =============================================
  // FORMULARIO
  // =============================================

  const [mostrarFormulario, setMostrarFormulario] =
    useState(false);

  const [libroEditando, setLibroEditando] =
    useState<LibroDigitalVista | null>(null);

  const [ocupadoId, setOcupadoId] =
    useState<string | null>(null);

  // =============================================
  // VISOR PDF
  // =============================================

  const [visor, setVisor] =
    useState<VisorDatos | null>(null);

  const [renovando, setRenovando] =
    useState(false);

  const [errorVisor, setErrorVisor] =
    useState("");

  // =============================================
  // CARGAR INFORMACIÓN
  // =============================================

  const usuarioId = usuario?.id;
  const [paginas, setPaginas] = useState<Record<string, number>>({});

  useEffect(() => {

    if (!usuarioId) return;

    let activo = true;

    Promise.all([
      obtenerLibrosDigitales(),
      obtenerCategorias(),
    ])
      .then(([datosLibros, datosCategorias]) => {

        if (!activo) return;

        setLibros(datosLibros);
        setPaginas(Object.fromEntries(datosLibros.map(({ id }) => [id, leerPagina(usuarioId, id)])));
        setCategorias(datosCategorias);

      })
      .catch((err: unknown) => {

        if (!activo) return;

        setError(mensajeError(err));

      })
      .finally(() => {

        if (activo) {
          setCargando(false);
        }

      });

    return () => {
      activo = false;
    };

  }, [usuarioId, esAdmin, revision]);

  function actualizarCatalogo() {

    setCargando(true);
    setError("");

    setRevision((anterior) => anterior + 1);

  }

  // =============================================
  // ESTADÍSTICAS
  // =============================================

  const librosVisibles = esAdmin
    ? libros
    : libros.filter((libro) => libro.publicado);

  const totalLibros = librosVisibles.length;

  const totalPublicados = librosVisibles.filter(
    (libro) => libro.publicado
  ).length;

  const totalBorradores = librosVisibles.filter(
    (libro) => !libro.publicado
  ).length;

  const totalAlmacenamiento = (
    librosVisibles.reduce(
      (total, libro) => total + libro.tamano_bytes,
      0
    ) /
    (1024 * 1024)
  ).toFixed(2);

  // =============================================
  // FILTRAR CATÁLOGO
  // =============================================

  const textoBusqueda =
    busqueda.trim().toLowerCase();

  const librosFiltrados = librosVisibles.filter(
    (libro) => {

      const coincideBusqueda =
        libro.titulo
          .toLowerCase()
          .includes(textoBusqueda) ||

        libro.autor
          .toLowerCase()
          .includes(textoBusqueda) ||

        libro.categoriaNombre
          .toLowerCase()
          .includes(textoBusqueda);

      const coincideCategoria =
        !categoriaFiltro ||
        libro.categoria_id === categoriaFiltro;

      const coincideEstado =
        !esAdmin ||
        estadoFiltro === "todos" ||
        (
          estadoFiltro === "publicados" &&
          libro.publicado
        ) ||
        (
          estadoFiltro === "borradores" &&
          !libro.publicado
        );

      return (
        coincideBusqueda &&
        coincideCategoria &&
        coincideEstado
      );

    }
  );

  // =============================================
  // ABRIR Y CERRAR FORMULARIO
  // =============================================

  function abrirFormulario() {

    if (!esAdmin) return;

    setLibroEditando(null);
    setMostrarFormulario(true);
    setMensaje("");
    setError("");

  }

  function editarLibro(libro: LibroDigitalVista) {

    if (!esAdmin) return;

    setLibroEditando(libro);
    setMostrarFormulario(true);
    setMensaje("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

  }

  function cerrarFormulario() {

    setMostrarFormulario(false);
    setLibroEditando(null);

  }

  // =============================================
  // REGISTRAR LIBRO
  // =============================================

  async function handleRegistrar(
    datos: LibroDigitalRegistro
  ) {

    if (!esAdmin) {
      throw new Error("No tienes autorización.");
    }

    await registrarLibroDigital(datos);

    cerrarFormulario();

    setMensaje(
      "Libro digital registrado correctamente como borrador."
    );

    actualizarCatalogo();

  }

  // =============================================
  // ACTUALIZAR LIBRO
  // =============================================

  async function handleActualizar(
    id: string,
    datos: LibroDigitalDatos
  ) {

    if (!esAdmin) {
      throw new Error("No tienes autorización.");
    }

    await actualizarLibroDigital(id, datos);

    cerrarFormulario();

    setMensaje(
      "Información del libro actualizada correctamente."
    );

    actualizarCatalogo();

  }

  // =============================================
  // PUBLICAR / DESPUBLICAR
  // =============================================

  async function handlePublicar(
    libro: LibroDigitalVista
  ) {

    if (!esAdmin || ocupadoId) return;

    const nuevoEstado = !libro.publicado;

    const confirmacion = window.confirm(
      nuevoEstado
        ? `¿Publicar "${libro.titulo}" para todos los lectores registrados?`
        : `¿Despublicar "${libro.titulo}"?`
    );

    if (!confirmacion) return;

    setOcupadoId(libro.id);
    setError("");
    setMensaje("");

    try {

      await cambiarPublicacionLibroDigital(
        libro.id,
        nuevoEstado
      );

      setMensaje(
        nuevoEstado
          ? "Libro publicado correctamente."
          : "Libro despublicado correctamente."
      );

      actualizarCatalogo();

    } catch (err) {

      setError(mensajeError(err));

    } finally {

      setOcupadoId(null);

    }

  }

  // =============================================
  // ELIMINAR LIBRO
  // =============================================

  async function handleEliminar(
    libro: LibroDigitalVista
  ) {

    if (!esAdmin || ocupadoId) return;

    const confirmacion = window.confirm(
      `¿Eliminar definitivamente "${libro.titulo}" y su archivo PDF? Esta acción no se puede deshacer.`
    );

    if (!confirmacion) return;

    setOcupadoId(libro.id);
    setError("");
    setMensaje("");

    try {

      await eliminarLibroDigital(libro.id);

      setMensaje(
        "Libro digital eliminado correctamente."
      );

      actualizarCatalogo();

    } catch (err) {

      setRevision((anterior) => anterior + 1);
      setError(mensajeError(err));

    } finally {

      setOcupadoId(null);

    }

  }

  // =============================================
  // ABRIR VISOR PDF
  // =============================================

  async function handleLeer(
    libro: LibroDigitalVista
  ) {
    if (!usuarioId) return;

    if (ocupadoId) return;

    if (!libro.publicado && !esAdmin) return;

    setOcupadoId(libro.id);
    setError("");
    setErrorVisor("");

    try {

      const url = await obtenerUrlLectura(libro.id);

      setVisor({
        usuarioId,
        libro,
        url,
      });

    } catch (err) {

      setError(mensajeError(err));

    } finally {

      setOcupadoId(null);

    }

  }

  // =============================================
  // RENOVAR ENLACE PDF
  // =============================================

  async function renovarAcceso() {

    if (!visor || renovando) return;

    const libroId = visor.libro.id;

    setRenovando(true);
    setErrorVisor("");

    try {

      const url = await obtenerUrlLectura(libroId);

      setVisor((anterior) => {

        if (!anterior) return null;

        if (anterior.libro.id !== libroId) {
          return anterior;
        }

        return {
          ...anterior,
          url,
        };

      });

    } catch (err) {

      setErrorVisor(mensajeError(err));

      setVisor((anterior) =>
        anterior?.libro.id === libroId
          ? { ...anterior, url: "" }
          : anterior
      );

    } finally {

      setRenovando(false);

    }

  }

  function cerrarVisor() {
    if (visor && usuarioId) {
      const id = visor.libro.id;
      const pagina = leerPagina(usuarioId, id);
      setPaginas((prev) => ({ ...prev, [id]: pagina }));
    }

    setVisor(null);
    setErrorVisor("");

  }

  // =============================================
  // INTERFAZ PRINCIPAL
  // =============================================

  return (

    <div className="space-y-6">

      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-[30px] font-normal text-slate-800">
            Biblioteca Digital
          </h1>

          <p className="mt-1 text-sm text-slate-500">

            {esAdmin
              ? "Administra y publica los recursos bibliográficos digitales."
              : "Explora y lee los libros digitales disponibles."}

          </p>

        </div>

        <div className="flex flex-wrap items-center gap-3">

          <button
            type="button"
            onClick={actualizarCatalogo}
            disabled={cargando || Boolean(ocupadoId)}
            className="flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              className={cargando ? "animate-spin" : ""}
            />

            Actualizar

          </button>

          {esAdmin && (

            <button
              type="button"
              onClick={abrirFormulario}
              disabled={
                mostrarFormulario ||
                cargando ||
                Boolean(ocupadoId)
              }
              className="flex h-10 items-center gap-2 rounded-md bg-[#047857] px-4 text-sm font-medium text-white hover:bg-[#064E3B] disabled:opacity-50"
            >

              <Plus size={19} />

              Nuevo libro digital

            </button>

          )}

        </div>

      </div>

      {/* INDICADORES */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">

            <Library size={25} />

          </div>

          <div>

            <p className="text-xs text-slate-500">
              Libros digitales
            </p>

            <p className="text-2xl font-semibold text-slate-800">
              {totalLibros}
            </p>

          </div>

        </div>

        <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">

            <BookOpen size={25} />

          </div>

          <div>

            <p className="text-xs text-slate-500">
              Publicados
            </p>

            <p className="text-2xl font-semibold text-slate-800">
              {totalPublicados}
            </p>

          </div>

        </div>

        {esAdmin && (

          <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">

              <BookMarked size={25} />

            </div>

            <div>

              <p className="text-xs text-slate-500">
                Borradores
              </p>

              <p className="text-2xl font-semibold text-slate-800">
                {totalBorradores}
              </p>

            </div>

          </div>

        )}

        <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">

            <HardDrive size={25} />

          </div>

          <div>

            <p className="text-xs text-slate-500">
              {esAdmin
                ? "Tamaño del catálogo"
                : "Contenido disponible"}
            </p>

            <p className="text-2xl font-semibold text-slate-800">

              {totalAlmacenamiento}

              <span className="ml-1 text-sm font-normal">
                MB
              </span>

            </p>

          </div>

        </div>

      </div>

      {/* MENSAJE DE ÉXITO */}

      {mensaje && (

        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >

          <CheckCircle2 size={20} className="shrink-0" />

          <span className="flex-1">{mensaje}</span>

          <button
            type="button"
            aria-label="Cerrar mensaje"
            onClick={() => setMensaje("")}
          >

            <X size={18} />

          </button>

        </div>

      )}

      {/* MENSAJE DE ERROR */}

      {error && (

        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >

          <AlertCircle size={20} className="shrink-0" />

          <span className="flex-1">{error}</span>

          <button
            type="button"
            aria-label="Cerrar error"
            onClick={() => setError("")}
          >

            <X size={18} />

          </button>

        </div>

      )}

      {/* FORMULARIO */}

      {esAdmin && mostrarFormulario && (

        <LibroDigitalForm
          key={libroEditando?.id ?? "nuevo"}
          categorias={categorias}
          libro={libroEditando}
          onRegistrar={handleRegistrar}
          onActualizar={handleActualizar}
          onCancelar={cerrarFormulario}
        />

      )}

      {/* FILTROS */}

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

          <div className="relative xl:col-span-2">

            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Buscar libros digitales"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por título, autor o categoría..."
              className="h-10 w-full rounded-md border border-slate-300 pl-10 pr-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />

          </div>

          <select
            aria-label="Filtrar por categoría"
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-emerald-600"
          >

            <option value="">
              Todas las categorías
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

          {esAdmin && (

            <select
              aria-label="Filtrar por estado"
              value={estadoFiltro}
              onChange={(e) =>
                setEstadoFiltro(
                  e.target.value as FiltroEstado
                )
              }
              className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-emerald-600"
            >

              <option value="todos">
                Todos los estados
              </option>

              <option value="publicados">
                Publicados
              </option>

              <option value="borradores">
                Borradores
              </option>

            </select>

          )}

        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">

          <p className="text-sm text-slate-500">

            Mostrando {librosFiltrados.length} de {totalLibros} libros digitales

          </p>

          <button
            type="button"
            onClick={() => {
              setBusqueda("");
              setCategoriaFiltro("");
              setEstadoFiltro("todos");
            }}
            className="text-xs font-medium text-emerald-700 hover:underline"
          >

            Limpiar filtros

          </button>

        </div>

      </section>

      {/* CATÁLOGO */}

      {cargando ? (

        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white">

          <LoaderCircle
            size={32}
            className="animate-spin text-emerald-600"
          />

          <p className="text-sm text-slate-500">
            Cargando biblioteca digital...
          </p>

        </div>

      ) : librosFiltrados.length === 0 ? (

        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white p-8 text-center">

          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">

            <FileText size={38} />

          </div>

          <h2 className="text-lg font-semibold text-slate-700">

            {error
              ? "No se pudo cargar el catálogo"
              : "No se encontraron libros digitales"}

          </h2>

          <p className="max-w-md text-sm text-slate-500">

            {error
              ? "Actualiza la página para volver a intentarlo."
              : esAdmin
                ? "Registra un nuevo libro digital o modifica los filtros de búsqueda."
                : "Todavía no hay libros disponibles que coincidan con tu búsqueda."}

          </p>

          {esAdmin && !error && (

            <button
              type="button"
              onClick={abrirFormulario}
              disabled={mostrarFormulario || Boolean(ocupadoId)}
              className="mt-2 flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >

              <Plus size={17} />

              Registrar libro

            </button>

          )}

        </div>

      ) : (

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

          {librosFiltrados.map((libro) => (

            <LibroDigitalCard
              key={libro.id}
              libro={libro}
              esAdmin={esAdmin}
              ocupado={
                Boolean(ocupadoId) ||
                mostrarFormulario
              }
              onLeer={handleLeer}
              pagina={paginas[libro.id]}
              onEditar={editarLibro}
              onPublicar={handlePublicar}
              onEliminar={handleEliminar}
            />

          ))}

        </div>

      )}

      {/* VISOR PDF */}

      {visor && visor.usuarioId === usuarioId && (esAdmin || visor.libro.publicado) && (

        <VisorPDF
          key={visor.libro.id}
          usuarioId={usuarioId}
          libro={visor.libro}
          url={visor.url}
          renovando={renovando}
          error={errorVisor}
          onCerrar={cerrarVisor}
          onRenovar={renovarAcceso}
        />

      )}

    </div>

  );
}
