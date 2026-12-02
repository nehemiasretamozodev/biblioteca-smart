"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Save, X, LoaderCircle } from "lucide-react";

import type {
  Libro,
  LibroDatos,
  Categoria,
} from "@/types/libro";

interface LibroFormProps {
  libro?: Libro;
  categorias: Categoria[];
  onSave: (datos: LibroDatos) => Promise<void>;
  onClose: () => void;
}

export default function LibroForm({
  libro,
  categorias,
  onSave,
  onClose,
}: LibroFormProps) {
  const [titulo, setTitulo] = useState(libro?.titulo || "");
  const [autor, setAutor] = useState(libro?.autor || "");
  const [isbn, setIsbn] = useState(libro?.isbn || "");

  const [categoria, setCategoria] = useState(
    libro?.categoria_id || ""
  );

  const [cantidad, setCantidad] = useState(
    String(libro?.cantidad ?? 1)
  );

  const [descripcion, setDescripcion] = useState(
    libro?.descripcion || ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inputClass =
    "mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");

    const unidades = Number(cantidad);

    if (
      !titulo.trim() ||
      !autor.trim() ||
      !categoria ||
      cantidad.trim() === "" ||
      !Number.isInteger(unidades) ||
      unidades < 0 ||
      unidades > 2147483647
    ) {
      setError("Completa correctamente los campos obligatorios.");
      return;
    }

    setLoading(true);

    try {
      await onSave({
        titulo: titulo.trim(),
        autor: autor.trim(),
        isbn: isbn.trim() || null,
        categoria_id: categoria,
        cantidad: unidades,
        descripcion: descripcion.trim() || null,
        estado: unidades > 0
          ? "disponible"
          : "no_disponible",
      });
    } catch {
      setError(
        "No se pudo guardar el libro. Verifica los datos, el ISBN y tus permisos."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-5 rounded border border-slate-200 bg-white">

      <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">

        <h2 className="text-base font-medium">
          {libro ? "Editar libro" : "Registrar nuevo libro"}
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

      <form onSubmit={guardar} className="p-5">

        <fieldset
          disabled={loading}
          className="grid gap-5 md:grid-cols-2"
        >

          <label>
            Título del libro *
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className={inputClass}
              required
              maxLength={200}
            />
          </label>

          <label>
            Autor *
            <input
              value={autor}
              onChange={(e) => setAutor(e.target.value)}
              className={inputClass}
              required
              maxLength={150}
            />
          </label>

          <label>
            ISBN
            <input
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              className={inputClass}
              maxLength={20}
              placeholder="Opcional"
            />
          </label>

          <label>
            Categoría *
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className={inputClass}
              required
            >
              <option value="">
                Seleccionar categoría
              </option>

              {categorias.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
          </label>

          <label>
            Cantidad de ejemplares *
            <input
              type="number"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              min={0}
              step={1}
              required
              className={inputClass}
            />
          </label>

          <label className="md:col-span-2">
            Descripción
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={4}
              maxLength={2000}
              className={inputClass}
            />
          </label>

        </fieldset>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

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
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {loading ? "Guardando..." : "Guardar libro"}

          </button>

        </div>

      </form>

    </section>
  );
}