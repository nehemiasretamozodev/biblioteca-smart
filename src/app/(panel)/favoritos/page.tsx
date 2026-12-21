"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Heart,
  BookOpen,
  Search,
  RefreshCw,
  Library,
  FileText,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useFavoritos } from "@/hooks/useFavoritos";

import {
  obtenerLibrosDigitales,
} from "@/services/biblioteca-digital.service";

import FavoritoButton from "@/components/favoritos/FavoritoButton";

import type {
  LibroDigitalVista,
} from "@/types/libro-digital";

interface EstadoCatalogo {
  clave: string;
  libros: LibroDigitalVista[];
  error: string;
}

export default function FavoritosPage() {
  const { usuario } = useAuth();

  const {
    idsFavoritos,
    cargando: cargandoFavoritos,
    error: errorFavoritos,
    ocupadoId,
    alternarFavorito,
    actualizarFavoritos,
  } = useFavoritos();

  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("");
  const [revision, setRevision] = useState(0);

  const [resultado, setResultado] =
    useState<EstadoCatalogo | null>(null);

  const usuarioId = usuario?.id;

  const clave = `${usuarioId ?? ""}-${revision}`;

  const libros =
    resultado?.clave === clave
      ? resultado.libros
      : [];

  const errorCatalogo =
    resultado?.clave === clave
      ? resultado.error
      : "";

  const cargandoCatalogo =
    Boolean(usuarioId) &&
    resultado?.clave !== clave;

  const cargando =
    cargandoFavoritos || cargandoCatalogo;

  const error = errorFavoritos || errorCatalogo;

  // ==========================================
  // CARGAR CATALOGO DIGITAL
  // ==========================================

  useEffect(() => {
    if (!usuarioId) {
      return;
    }

    let activo = true;

    obtenerLibrosDigitales()
      .then((datos) => {
        if (activo) {
          setResultado({
            clave,
            libros: datos.filter(
              (libro) => libro.publicado
            ),
            error: "",
          });
        }
      })
      .catch(() => {
        if (activo) {
          setResultado({
            clave,
            libros: [],
            error:
              "No se pudo cargar el catálogo digital.",
          });
        }
      });

    return () => {
      activo = false;
    };
  }, [usuarioId, clave]);

  // ==========================================
  // COLECCION PERSONAL
  // ==========================================

  const ids = new Set(idsFavoritos);

  const favoritos = libros.filter(
    (libro) => ids.has(libro.id)
  );

  const categorias = Array.from(
    new Set(
      favoritos.map(
        (libro) => libro.categoriaNombre
      )
    )
  ).sort((a, b) => a.localeCompare(b));

  const texto = busqueda.trim().toLowerCase();

  const favoritosFiltrados = favoritos.filter(
    (libro) => {
      const coincideBusqueda =
        libro.titulo.toLowerCase().includes(texto) ||
        libro.autor.toLowerCase().includes(texto) ||
        libro.categoriaNombre
          .toLowerCase()
          .includes(texto);

      const coincideCategoria =
        !categoria ||
        libro.categoriaNombre === categoria;

      return coincideBusqueda && coincideCategoria;
    }
  );

  const totalCategorias = categorias.length;

  const totalMB = (
    favoritos.reduce(
      (total, libro) =>
        total + libro.tamano_bytes,
      0
    ) /
    (1024 * 1024)
  ).toFixed(2);

  // ==========================================
  // ACTUALIZAR
  // ==========================================

  function actualizar() {
    actualizarFavoritos();
    setRevision((actual) => actual + 1);
  }

  return (
    <div className="space-y-6">

      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-[30px] font-normal text-slate-800">
            Mis favoritos
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Organiza y consulta tu colección personal
            de libros digitales.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            onClick={actualizar}
            disabled={cargando || Boolean(ocupadoId)}
            className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                cargando ? "animate-spin" : ""
              }
            />
            Actualizar
          </button>

          <Link
            href="/biblioteca-digital"
            className="flex items-center gap-2 rounded-md bg-[#047857] px-4 py-2.5 text-sm text-white hover:bg-[#065F46]"
          >
            <Library size={17} />
            Explorar biblioteca
          </Link>

        </div>
      </div>

      {/* INDICADORES */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5">

          <div className="rounded-lg bg-red-50 p-3 text-red-500">
            <Heart size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Libros favoritos
            </p>

            <p className="text-2xl font-semibold text-slate-800">
              {cargando || error
                ? "—"
                : favoritos.length}
            </p>
          </div>

        </div>

        <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5">

          <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
            <Library size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Categorías
            </p>

            <p className="text-2xl font-semibold text-slate-800">
              {cargando || error
                ? "—"
                : totalCategorias}
            </p>
          </div>

        </div>

        <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5">

          <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
            <FileText size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Contenido disponible
            </p>

            <p className="text-2xl font-semibold text-slate-800">
              {cargando || error
                ? "—"
                : `${totalMB} MB`}
            </p>
          </div>

        </div>

      </div>

      {/* MENSAJES DE ERROR */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} />

          <span className="flex-1">
            {error}
          </span>

          <button
            type="button"
            onClick={actualizar}
            disabled={Boolean(ocupadoId)}
            className="font-medium underline"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* BUSQUEDA Y FILTROS */}

      <div className="flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white p-4">

        <div className="relative min-w-[200px] flex-1">

          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Buscar favoritos"
            value={busqueda}
            onChange={(e) =>
              setBusqueda(e.target.value)
            }
            placeholder="Buscar por título, autor o categoría..."
            className="w-full rounded-md border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
          />

        </div>

        <select
          aria-label="Filtrar por categoría"
          value={categoria}
          onChange={(e) =>
            setCategoria(e.target.value)
          }
          className="rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-emerald-500"
        >
          <option value="">
            Todas las categorías
          </option>

          {categorias.map((nombre) => (
            <option key={nombre} value={nombre}>
              {nombre}
            </option>
          ))}
        </select>

      </div>

      {/* ESTADO DE CARGA */}

      {cargando && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white py-16">

          <LoaderCircle
            size={32}
            className="animate-spin text-emerald-600"
          />

          <p className="mt-4 text-sm text-slate-500">
            Cargando tus favoritos...
          </p>

        </div>
      )}

      {/* COLECCION VACIA */}

      {!cargando &&
        !error &&
        favoritos.length === 0 && (

          <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

            <div className="rounded-full bg-red-50 p-5">
              <Heart
                size={40}
                className="text-red-400"
              />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-slate-700">
              Aún no tienes favoritos disponibles
            </h2>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              Explora la biblioteca digital y guarda
              tus libros preferidos para encontrarlos
              fácilmente.
            </p>

            <Link
              href="/biblioteca-digital"
              className="mt-6 flex items-center gap-2 rounded-md bg-[#047857] px-5 py-3 text-sm text-white hover:bg-[#065F46]"
            >
              <Library size={17} />
              Explorar biblioteca digital
            </Link>

          </div>
        )}

      {/* SIN RESULTADOS */}

      {!cargando &&
        !error &&
        favoritos.length > 0 &&
        favoritosFiltrados.length === 0 && (

          <div className="rounded-lg border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
            No se encontraron libros con los filtros
            seleccionados.
          </div>
        )}

      {/* TARJETAS DE FAVORITOS */}

      {!cargando && !error && (

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

          {favoritosFiltrados.map((libro) => (

            <article
              key={libro.id}
              className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-shadow hover:shadow-md"
            >

              {/* PORTADA */}

              <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-200">

                <BookOpen
                  size={58}
                  strokeWidth={1.4}
                  className="text-emerald-700"
                />

                <span className="absolute left-3 top-3 rounded bg-white px-2 py-1 text-[10px] font-semibold text-emerald-700">
                  PDF
                </span>

                <div className="absolute right-3 top-3">

                  <FavoritoButton
                    favorito={true}
                    cargando={ocupadoId === libro.id}
                    disabled={Boolean(ocupadoId)}
                    onClick={() =>
                      alternarFavorito(libro.id)
                    }
                  />

                </div>

              </div>

              {/* INFORMACION */}

              <div className="flex flex-1 flex-col p-4">

                <p className="text-xs font-medium text-emerald-600">
                  {libro.categoriaNombre}
                </p>

                <h2 className="mt-2 text-base font-semibold text-slate-800">
                  {libro.titulo}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {libro.autor}
                </p>

                <p className="mt-3 line-clamp-3 text-sm text-slate-500">
                  {libro.descripcion ||
                    "Sin descripción disponible."}
                </p>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">

                  <p>
                    Tamaño:{" "}
                    {(
                      libro.tamano_bytes /
                      (1024 * 1024)
                    ).toFixed(2)}{" "}
                    MB
                  </p>

                  <p>
                    Licencia: {libro.licencia}
                  </p>

                </div>

                {/* ACCESO AL LIBRO */}

                <div className="mt-auto pt-4">

                  <Link
                    href={`/biblioteca-digital?libro=${encodeURIComponent(libro.id)}`}
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-[#047857] px-4 py-2.5 text-sm text-white hover:bg-[#065F46]"
                  >
                    <BookOpen size={16} />
                    Leer libro
                  </Link>

                </div>

              </div>

            </article>
          ))}

        </div>
      )}

    </div>
  );
}