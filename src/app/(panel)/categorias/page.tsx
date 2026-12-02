"use client";

import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  LoaderCircle,
  FolderOpen,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import CategoriaForm from "@/components/categorias/CategoriaForm";
import CategoriaTable from "@/components/categorias/CategoriaTable";

import type {
  Categoria,
  CategoriaDatos,
} from "@/types/categoria";

import {
  obtenerCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
  mensajeErrorCategoria,
} from "@/services/categorias.service";

export default function CategoriasPage() {
  const { usuario } = useAuth();

  const esAdmin = usuario?.rol === "Bibliotecario";

  const [categorias, setCategorias] =
    useState<Categoria[]>([]);

  const [busqueda, setBusqueda] = useState("");

  const [formOpen, setFormOpen] = useState(false);

  const [categoriaEditar, setCategoriaEditar] =
    useState<Categoria>();

  const [loading, setLoading] = useState(true);
  const [eliminando, setEliminando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // ==========================================
  // CARGA INICIAL
  // ==========================================

  useEffect(() => {
    let activo = true;

    obtenerCategorias()
      .then((datos) => {
        if (!activo) return;

        setCategorias(datos);
        setError("");
      })
      .catch(() => {
        if (!activo) return;

        setError("No se pudieron cargar las categorías.");
      })
      .finally(() => {
        if (activo) {
          setLoading(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  // ==========================================
  // ACTUALIZAR LISTADO
  // ==========================================

  async function cargarDatos() {
    setLoading(true);
    setError("");

    try {
      const datos = await obtenerCategorias();
      setCategorias(datos);
    } catch {
      setError("No se pudieron actualizar las categorías.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // REGISTRAR O EDITAR
  // ==========================================

  async function guardarCategoria(datos: CategoriaDatos) {
    if (!esAdmin) {
      throw new Error("Acceso no autorizado.");
    }

    if (categoriaEditar) {
      await actualizarCategoria(
        categoriaEditar.id,
        datos
      );

      setMensaje("Categoría actualizada correctamente.");
    } else {
      await crearCategoria(datos);

      setMensaje("Categoría registrada correctamente.");
    }

    setFormOpen(false);
    setCategoriaEditar(undefined);

    await cargarDatos();
  }

  // ==========================================
  // ELIMINAR
  // ==========================================

  async function borrarCategoria(categoria: Categoria) {
    if (!esAdmin || eliminando) return;

    const confirmar = window.confirm(
      `¿Deseas eliminar la categoría "${categoria.nombre}"?`
    );

    if (!confirmar) return;

    setEliminando(true);
    setError("");
    setMensaje("");

    try {
      await eliminarCategoria(categoria.id);

      setMensaje("Categoría eliminada correctamente.");

      await cargarDatos();
    } catch (err) {
      setError(mensajeErrorCategoria(err));
    } finally {
      setEliminando(false);
    }
  }

  // ==========================================
  // BUSCADOR
  // ==========================================

  const categoriasFiltradas = categorias.filter(
    (categoria) =>
      `${categoria.nombre} ${categoria.descripcion || ""}`
        .toLowerCase()
        .includes(busqueda.trim().toLowerCase())
  );

  // ==========================================
  // INTERFAZ
  // ==========================================

  return (
    <>

      {/* ENCABEZADO */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-[30px] font-normal tracking-tight">
            {esAdmin
              ? "Gestión de categorías"
              : "Categorías de libros"}
          </h1>

          <p className="mt-2 text-xs text-slate-500">
            Inicio / Categorías
          </p>

        </div>

        {esAdmin && (
          <button
            disabled={formOpen || loading || eliminando}
            onClick={() => {
              setCategoriaEditar(undefined);
              setMensaje("");
              setError("");
              setFormOpen(true);
            }}
            className="flex items-center gap-2 rounded bg-[#047857] px-4 py-2.5 text-sm text-white hover:bg-[#064E3B] disabled:opacity-50"
          >
            <Plus size={17} />

            Nueva categoría
          </button>
        )}

      </div>

      {/* INDICADOR */}

      <section className="mb-5 max-w-xs rounded border border-slate-200 bg-white p-5">

        <div className="flex items-center justify-between">

          <span className="text-xs text-slate-500">
            Categorías registradas
          </span>

          <FolderOpen
            size={23}
            className="text-emerald-700"
          />

        </div>

        <p className="mt-3 text-[28px] font-semibold text-slate-700">
          {loading || error ? "—" : categorias.length}
        </p>

      </section>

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
        <CategoriaForm
          key={categoriaEditar?.id || "nueva"}
          categoria={categoriaEditar}
          onSave={guardarCategoria}
          onClose={() => {
            setFormOpen(false);
            setCategoriaEditar(undefined);
          }}
        />
      )}

      {/* PANEL PRINCIPAL */}

      <section className="rounded border border-slate-200 bg-white">

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">

          <h2 className="font-medium">
            Lista de categorías
          </h2>

          <button
            disabled={loading || eliminando || formOpen}
            onClick={() => {
              void cargarDatos();
            }}
            className="flex items-center gap-2 rounded border border-slate-200 px-3 py-2 text-xs hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />

            Actualizar
          </button>

        </header>

        {/* BUSCADOR */}

        <div className="border-b border-slate-100 p-4">

          <div className="relative max-w-md">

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
              placeholder="Buscar categoría..."
              aria-label="Buscar categoría"
              className="w-full rounded border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-600"
            />

          </div>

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

          <CategoriaTable
            categorias={categoriasFiltradas}
            esAdmin={esAdmin}
            ocupado={formOpen || eliminando}
            onEdit={(categoria) => {
              setCategoriaEditar(categoria);
              setMensaje("");
              setError("");
              setFormOpen(true);
            }}
            onDelete={borrarCategoria}
          />

        )}

        <footer className="border-t border-slate-200 p-4 text-xs text-slate-500">

          Mostrando {categoriasFiltradas.length} de{" "}
          {categorias.length} categorías.

        </footer>

      </section>

    </>
  );
}