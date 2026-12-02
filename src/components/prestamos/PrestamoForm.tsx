"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Save, X } from "lucide-react";

import type { Libro } from "@/types/libro";

import type {
  Lector,
  PrestamoDatos,
} from "@/types/prestamo";

interface Props {
  libros: Libro[];
  lectores: Lector[];
  ocupado: boolean;
  onSave: (datos: PrestamoDatos) => Promise<void>;
  onClose: () => void;
}

export default function PrestamoForm({
  libros,
  lectores,
  ocupado,
  onSave,
  onClose,
}: Props) {
  const [libro, setLibro] = useState("");
  const [lector, setLector] = useState("");
  const [fecha, setFecha] = useState("");

  const hoy = new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Lima",
  });

  const disponibles = libros.filter(
    (item) =>
      item.cantidad > 0 &&
      item.estado === "disponible"
  );

  const inputClass =
    "mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600";

  async function guardar(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (ocupado || !libro || !lector || !fecha) return;

    await onSave({
      libro_id: libro,
      usuario_id: lector,
      fecha_limite: fecha,
    });
  }

  return (
    <section className="mb-5 rounded border border-slate-200 bg-white">

      <header className="flex items-center justify-between border-b border-slate-200 p-5">
        <h2 className="font-medium">
          Registrar nuevo préstamo
        </h2>

        <button
          type="button"
          disabled={ocupado}
          onClick={onClose}
          aria-label="Cerrar formulario"
        >
          <X size={20} />
        </button>
      </header>

      <form onSubmit={guardar} className="p-5">

        <fieldset
          disabled={ocupado}
          className="grid gap-5 md:grid-cols-2"
        >

          <label>
            Seleccionar lector *

            <select
              required
              value={lector}
              onChange={(e) => setLector(e.target.value)}
              className={inputClass}
            >
              <option value="">
                Seleccionar lector
              </option>

              {lectores.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.email}
                </option>
              ))}
            </select>
          </label>

          <label>
            Seleccionar libro *

            <select
              required
              value={libro}
              onChange={(e) => setLibro(e.target.value)}
              className={inputClass}
            >
              <option value="">
                Seleccionar libro
              </option>

              {disponibles.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.titulo} ({item.cantidad} disponibles)
                </option>
              ))}
            </select>
          </label>

          <label>
            Fecha de préstamo

            <input
              value={hoy}
              readOnly
              className={`${inputClass} bg-slate-50`}
            />
          </label>

          <label>
            Fecha límite de devolución *

            <input
              type="date"
              min={hoy}
              required
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className={inputClass}
            />
          </label>

        </fieldset>

        {disponibles.length === 0 && (
          <p className="mt-4 text-sm text-amber-700">
            No hay libros disponibles para prestar.
          </p>
        )}

        {lectores.length === 0 && (
          <p className="mt-4 text-sm text-amber-700">
            No hay lectores registrados.
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">

          <button
            type="button"
            disabled={ocupado}
            onClick={onClose}
            className="rounded border border-slate-300 px-4 py-2"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={
              ocupado ||
              disponibles.length === 0 ||
              lectores.length === 0
            }
            className="flex items-center gap-2 rounded bg-[#047857] px-4 py-2 text-white hover:bg-[#064E3B] disabled:opacity-50"
          >
            <Save size={16} />

            {ocupado ? "Guardando..." : "Registrar préstamo"}
          </button>

        </div>

      </form>
    </section>
  );
}