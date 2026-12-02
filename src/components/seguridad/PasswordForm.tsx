"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  LoaderCircle,
  Save,
} from "lucide-react";

import {
  cambiarContrasena,
} from "@/services/seguridad.service";

export default function PasswordForm() {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");

  const [mostrar, setMostrar] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const inputClass =
    "mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  async function guardar(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setMensaje("");

    if (!actual) {
      setError("Ingresa tu contraseña actual.");
      return;
    }

    if (nueva.length < 12) {
      setError(
        "La nueva contraseña debe tener al menos 12 caracteres."
      );
      return;
    }

    if (actual === nueva) {
      setError(
        "La nueva contraseña debe ser diferente de la actual."
      );
      return;
    }

    if (nueva !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      await cambiarContrasena(actual, nueva);

      setActual("");
      setNueva("");
      setConfirmar("");
      setMostrar(false);

      setMensaje(
        "Tu contraseña se actualizó correctamente."
      );
    } catch {
      setError(
        "No se pudo cambiar la contraseña. Verifica la contraseña actual y los requisitos de seguridad."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="max-w-2xl rounded border border-slate-200 bg-white">

      {/* ENCABEZADO */}

      <header className="flex items-center gap-3 border-b border-slate-200 p-5">

        <LockKeyhole
          size={21}
          className="text-emerald-700"
        />

        <div>
          <h2 className="font-medium">
            Cambiar contraseña
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Protege el acceso a tu cuenta.
          </p>
        </div>

      </header>

      <form onSubmit={guardar} className="p-6">

        <fieldset
          disabled={loading}
          className="space-y-5"
        >

          <div>
            <label
              htmlFor="actual"
              className="text-[13px] font-medium"
            >
              Contraseña actual
            </label>

            <input
              id="actual"
              type={mostrar ? "text" : "password"}
              autoComplete="current-password"
              value={actual}
              onChange={(e) => setActual(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="nueva"
              className="text-[13px] font-medium"
            >
              Nueva contraseña
            </label>

            <input
              id="nueva"
              type={mostrar ? "text" : "password"}
              autoComplete="new-password"
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
              required
              minLength={12}
              className={inputClass}
            />

            <p className="mt-2 text-xs text-slate-500">
              Utiliza al menos 12 caracteres y evita reutilizar contraseñas.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmar"
              className="text-[13px] font-medium"
            >
              Confirmar nueva contraseña
            </label>

            <input
              id="confirmar"
              type={mostrar ? "text" : "password"}
              autoComplete="new-password"
              value={confirmar}
              onChange={(e) =>
                setConfirmar(e.target.value)
              }
              required
              minLength={12}
              className={inputClass}
            />
          </div>

          <button
            type="button"
            aria-pressed={mostrar}
            onClick={() => setMostrar(!mostrar)}
            className="flex items-center gap-2 text-xs text-emerald-700"
          >
            {mostrar ? (
              <EyeOff size={17} />
            ) : (
              <Eye size={17} />
            )}

            {mostrar
              ? "Ocultar contraseñas"
              : "Mostrar contraseñas"}
          </button>

        </fieldset>

        {/* MENSAJES */}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded border border-red-200 bg-red-50 p-3 text-red-700"
          >
            {error}
          </div>
        )}

        {mensaje && (
          <div
            role="status"
            className="mt-5 rounded border border-emerald-200 bg-emerald-50 p-3 text-emerald-700"
          >
            {mensaje}
          </div>
        )}

        {/* GUARDAR */}

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded bg-[#047857] px-4 py-2.5 text-sm text-white hover:bg-[#064E3B] disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {loading
              ? "Guardando..."
              : "Actualizar contraseña"}
          </button>

        </div>

      </form>

    </section>
  );
}