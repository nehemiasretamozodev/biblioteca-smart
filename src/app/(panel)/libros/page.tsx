"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Search, LoaderCircle, RefreshCw } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import LibroForm from "@/components/libros/LibroForm";
import LibroTable from "@/components/libros/LibroTable";

import type {
  Libro,
  LibroDatos,
  Categoria,
} from "@/types/libro";

import {
  obtenerLibros,
  obtenerCategorias,
  crearLibro,
  actualizarLibro,
  eliminarLibro,
} from "@/services/libros.service";

export default function LibrosPage() {
  const { usuario } = useAuth();

  const esAdmin = usuario?.rol === "Bibliotecario";

  const [libros, setLibros] = useState<Libro[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [libroEditar, setLibroEditar] = useState<Libro>();

  const [loading, setLoading] = useState(true);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // ==========================================
// CARGAR DATOS
// ==========================================

const cargarDatos = useCallback(
  (vigente: () => boolean = () => true) => {
    return Promise.all([
      obtenerLibros(),
      obtenerCategorias(),
    ])
      .then(([listaLibros, listaCategorias]) => {
        if (!vigente()) return;

        setLibros(listaLibros);
        setCategorias(listaCategorias);
        setError("");
      })
      .catch(() => {
        if (!vigente()) return;

        setError(
          "No se pudo cargar el catálogo de libros."
        );
      })
      .finally(() => {
        if (vigente()) {
          setLoading(false);
        }
      });
  },
  []
);

useEffect(() => {
  let activo = true;

  void cargarDatos(() => activo);

  return () => {
    activo = false;
  };
}, [cargarDatos]); 
  // REGISTRAR O EDITAR

  async function guardarLibro(datos: LibroDatos) {
    if (!esAdmin) {
      throw new Error("Acceso no autorizado.");
    }

    if (libroEditar) {
      await actualizarLibro(libroEditar.id, datos);
      setMensaje("Libro actualizado correctamente.");
    } else {
      await crearLibro(datos);
      setMensaje("Libro registrado correctamente.");
    }

    setFormOpen(false);
    setLibroEditar(undefined);

    await cargarDatos();
  }

  // ELIMINAR

  async function borrarLibro(libro: Libro) {
    if (!esAdmin || eliminando) return;

    const confirmar = window.confirm(
      `¿Deseas eliminar el libro "${libro.titulo}"?`
    );

    if (!confirmar) return;

    setEliminando(true);
    setError("");
    setMensaje("");

    try {
      await eliminarLibro(libro.id);

      setMensaje("Libro eliminado correctamente.");

      await cargarDatos();
    } catch {
      setError(
        "No se pudo eliminar el libro. Puede tener préstamos asociados o existir una restricción de acceso."
      );
    } finally {
      setEliminando(false);
    }
  }

  // FILTROS

  const librosFiltrados = libros.filter((libro) => {
    const texto =
      `${libro.titulo} ${libro.autor} ${libro.isbn || ""}`.toLowerCase();

    const coincideBusqueda = texto.includes(
      busqueda.trim().toLowerCase()
    );

    const coincideCategoria =
      !filtroCategoria ||
      libro.categoria_id === filtroCategoria;

    return coincideBusqueda && coincideCategoria;
  });

  return (
    <>

      {/* ENCABEZADO */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-[30px] font-normal tracking-tight">
            {esAdmin ? "Gestión de libros" : "Catálogo de libros"}
          </h1>

          <p className="mt-2 text-xs text-slate-500">
            Inicio / Libros
          </p>
        </div>

        {esAdmin && (
          <button
            disabled={formOpen || loading || eliminando}
            onClick={() => {
              setLibroEditar(undefined);
              setMensaje("");
              setFormOpen(true);
            }}
            className="flex items-center gap-2 rounded bg-[#047857] px-4 py-2.5 text-sm text-white hover:bg-[#064E3B] disabled:opacity-50"
          >
            <Plus size={17} />
            Nuevo libro
          </button>
        )}

      </div>

      {/* MENSAJES */}

      {mensaje && (
        <div
          role="status"
          className="mb-5 rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          {mensaje}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* FORMULARIO */}

      {formOpen && esAdmin && (
        <LibroForm
          key={libroEditar?.id || "nuevo"}
          libro={libroEditar}
          categorias={categorias}
          onSave={guardarLibro}
          onClose={() => {
            setFormOpen(false);
            setLibroEditar(undefined);
          }}
        />
      )}

      {/* PANEL DE LIBROS */}

      <section className="rounded border border-slate-200 bg-white">

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">

          <h2 className="font-medium">
            Lista de libros
          </h2>

          <button
            disabled={loading || eliminando || formOpen}
            onClick={() => {
              setLoading(true);
              void cargarDatos();
            }}
            className="flex items-center gap-2 rounded border border-slate-200 px-3 py-2 text-xs hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            Actualizar
          </button>

        </header>

        {/* BUSCADOR Y FILTROS */}

        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4">

          <div className="relative flex-1">

            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por título, autor o ISBN..."
              aria-label="Buscar libro"
              className="w-full rounded border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-600"
            />

          </div>

          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            aria-label="Filtrar por categoría"
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Todas las categorías</option>

            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </select>

        </div>

        {/* TABLA */}

        {loading ? (
          <div className="flex justify-center p-12">
            <LoaderCircle
              size={30}
              className="animate-spin text-emerald-700"
            />
          </div>
        ) : (
          <LibroTable
            libros={librosFiltrados}
            categorias={categorias}
            esAdmin={esAdmin}
            ocupado={formOpen || eliminando}
            onEdit={(libro) => {
              setLibroEditar(libro);
              setMensaje("");
              setFormOpen(true);
            }}
            onDelete={borrarLibro}
          />
        )}

        <footer className="border-t border-slate-200 p-4 text-xs text-slate-500">

          Mostrando {librosFiltrados.length} de{" "}
          {libros.length} libros registrados.

        </footer>

      </section>

    </>
  );
}