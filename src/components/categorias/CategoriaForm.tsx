"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
  Save,
  X,
  LoaderCircle,
} from "lucide-react";

import type {
  Categoria,
  CategoriaDatos,
} from "@/types/categoria";

import {
  mensajeErrorCategoria,
} from "@/services/categorias.service";

interface CategoriaFormProps {
  categoria?: Categoria;
  onSave: (datos: CategoriaDatos) => Promise<void>;
  onClose: () => void;
}

export default function CategoriaForm({
  categoria,
  onSave,
  onClose,
}: CategoriaFormProps) {
  const [nombre, setNombre] = useState(
    categoria?.nombre || ""
  );

  const [descripcion, setDescripcion] = useState(
    categoria?.descripcion || ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inputClass =
    "mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!nombre.trim()) {
      setError("El nombre de la categoría es obligatorio.");
      return;
    }

    setLoading(true);

    try {
      await onSave({
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
      });
    } catch (err) {
      setError(mensajeErrorCategoria(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-5 rounded border border-slate-200 bg-white">

      {/* ENCABEZADO */}

      <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">

        <h2 className="text-base font-medium">
          {categoria
            ? "Editar categoría"
            : "Nueva categoría"}
        </h2>

        <button
          type="button"
          disabled={loading}
          onClick={onClose}
          aria-label="Cerrar formulario"
          className="text-slate-500 hover:text-red-600"
        >
          <X size={20} />
        </button>

      </header>

      {/* FORMULARIO */}

      <form onSubmit={guardar} className="p-5">

        <fieldset
          disabled={loading}
          className="space-y-5"
        >

          <div>

            <label
              htmlFor="nombre"
              className="text-[13px] font-medium"
            >
              Nombre de la categoría *
            </label>

            <input
              id="nombre"
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value)
              }
              maxLength={100}
              required
              placeholder="Ejemplo: Ingeniería"
              className={inputClass}
            />

          </div>

          <div>

            <label
              htmlFor="descripcion"
              className="text-[13px] font-medium"
            >
              Descripción
            </label>

            <textarea
              id="descripcion"
              value={descripcion}
              onChange={(e) =>
                setDescripcion(e.target.value)
              }
              rows={4}
              maxLength={500}
              placeholder="Descripción de la categoría..."
              className={inputClass}
            />

          </div>

        </fieldset>

        {/* ERRORES */}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {/* BOTONES */}

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded bg-[#047857] px-4 py-2 text-sm text-white hover:bg-[#064E3B] disabled:opacity-50"
          >

            {loading ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Save size={16} />
            )}

            {loading
              ? "Guardando..."
              : "Guardar categoría"}

          </button>

        </div>

      </form>

    </section>
  );
}