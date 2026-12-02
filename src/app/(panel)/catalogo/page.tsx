"use client";

import { useEffect, useState } from "react";

import {
  Search,
  RefreshCw,
  LoaderCircle,
  BookOpen,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import LibroCard from "@/components/catalogo/LibroCard";

import type { LibroCatalogo } from "@/types/catalogo";
import type { Categoria } from "@/types/libro";

import {
  obtenerCatalogo,
  subirPortada,
} from "@/services/catalogo.service";

import {
  obtenerCategorias,
} from "@/services/libros.service";

export default function CatalogoPage() {
  const { usuario } = useAuth();

  const esAdmin = usuario?.rol === "Bibliotecario";

  const [libros, setLibros] = useState<LibroCatalogo[]>([]);

  const [categorias, setCategorias] =
    useState<Categoria[]>([]);

  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("");
  const [disponibilidad, setDisponibilidad] =
    useState("todos");

  const [loading, setLoading] = useState(true);
  const [subiendo, setSubiendo] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // ==========================================
  // CARGA INICIAL
  // ==========================================

  useEffect(() => {
    let activo = true;

    Promise.all([
      obtenerCatalogo(),
      obtenerCategorias(),
    ])
      .then(([listaLibros, listaCategorias]) => {
        if (!activo) return;

        setLibros(listaLibros);
        setCategorias(listaCategorias);
        setError("");
      })
      .catch(() => {
        if (activo) {
          setError("No se pudo cargar el catálogo.");
        }
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  // ==========================================
  // ACTUALIZAR CATALOGO
  // ==========================================

  async function cargarDatos() {
    setLoading(true);
    setError("");

    try {
      const [listaLibros, listaCategorias] =
        await Promise.all([
          obtenerCatalogo(),
          obtenerCategorias(),
        ]);

      setLibros(listaLibros);
      setCategorias(listaCategorias);
      setRevision((actual) => actual + 1);
    } catch {
      setError("No se pudo actualizar el catálogo.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // SUBIR PORTADA
  // ==========================================

  async function guardarPortada(
    id: string,
    archivo: File
  ) {
    if (!esAdmin || subiendo || loading) return;

    setSubiendo(id);
    setError("");
    setMensaje("");

    try {
      await subirPortada(id, archivo);

      setMensaje("Portada actualizada correctamente.");

      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la portada."
      );
    } finally {
      setSubiendo(null);
    }
  }

  // ==========================================
  // FILTROS
  // ==========================================

  const filtrados = libros.filter((libro) => {
    const texto =
      `${libro.titulo} ${libro.autor} ${libro.isbn || ""}`
        .toLowerCase();

    const coincideBusqueda = texto.includes(
      busqueda.trim().toLowerCase()
    );

    const coincideCategoria =
      !categoria || libro.categoria_id === categoria;

    const disponible =
      libro.cantidad > 0 &&
      libro.estado === "disponible";

    const coincideDisponibilidad =
      disponibilidad === "todos" ||
      (disponibilidad === "disponibles" && disponible) ||
      (disponibilidad === "agotados" && !disponible);

    return (
      coincideBusqueda &&
      coincideCategoria &&
      coincideDisponibilidad
    );
  });

  // ==========================================
  // INTERFAZ
  // ==========================================

  return (
    <>

      {/* ENCABEZADO */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-[30px] font-normal tracking-tight">
            Catálogo de libros
          </h1>

          <p className="mt-2 text-xs text-slate-500">
            Inicio / Catálogo visual
          </p>

        </div>

        <button
          disabled={loading || subiendo !== null}
          onClick={() => void cargarDatos()}
          className="flex items-center gap-2 rounded border border-slate-200 bg-white px-4 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Actualizar
        </button>

      </div>

      {/* MENSAJES */}

      {mensaje && (
        <div
          role="status"
          className="mb-5 rounded border border-emerald-200 bg-emerald-50 p-3 text-emerald-700"
        >
          {mensaje}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded border border-red-200 bg-red-50 p-3 text-red-700"
        >
          {error}
        </div>
      )}

      {/* BUSCADOR Y FILTROS */}

      <section className="mb-5 rounded border border-slate-200 bg-white p-4">

        <div className="flex flex-wrap gap-3">

          <div className="relative min-w-0 flex-1">

            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(e) =>
                setBusqueda(e.target.value)
              }
              aria-label="Buscar libro"
              placeholder="Buscar por título, autor o ISBN..."
              className="w-full rounded border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-600"
            />

          </div>

          <select
            value={categoria}
            onChange={(e) =>
              setCategoria(e.target.value)
            }
            aria-label="Filtrar por categoría"
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          >

            <option value="">
              Todas las categorías
            </option>

            {categorias.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nombre}
              </option>
            ))}

          </select>

          <select
            value={disponibilidad}
            onChange={(e) =>
              setDisponibilidad(e.target.value)
            }
            aria-label="Filtrar por disponibilidad"
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          >

            <option value="todos">
              Todos los libros
            </option>

            <option value="disponibles">
              Disponibles
            </option>

            <option value="agotados">
              No disponibles
            </option>

          </select>

        </div>

      </section>

      {/* TOTAL DE REGISTROS */}

      <div className="mb-4 flex items-center gap-2 text-sm text-slate-500">

        <BookOpen size={16} />

        Mostrando {filtrados.length} de{" "}
        {libros.length} libros.

      </div>

      {/* CATALOGO */}

      {loading ? (

        <div className="flex justify-center p-12">

          <LoaderCircle
            size={32}
            className="animate-spin text-emerald-700"
          />

        </div>

      ) : filtrados.length === 0 ? (

        <div className="rounded border border-slate-200 bg-white p-12 text-center">

          <BookOpen
            size={40}
            className="mx-auto mb-4 text-slate-300"
          />

          <p className="text-slate-500">
            No se encontraron libros.
          </p>

        </div>

      ) : (

        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

          {filtrados.map((libro) => (

            <LibroCard
              key={`${libro.id}-${revision}`}
              libro={libro}
              categoria={
                categorias.find(
                  (item) =>
                    item.id === libro.categoria_id
                )?.nombre || "Sin categoría"
              }
              esAdmin={esAdmin}
              ocupado={subiendo !== null}
              subiendo={subiendo === libro.id}
              onUpload={guardarPortada}
            />

          ))}

        </section>

      )}

    </>
  );
}