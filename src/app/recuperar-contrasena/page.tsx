"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import {
  BookOpen,
  Mail,
  ArrowLeft,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

export default function RecuperarContrasenaPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading || enviado) return;

    setLoading(true);
    setError("");

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo:
              `${window.location.origin}/restablecer-contrasena`,
          }
        );

      if (resetError) {
        if (resetError.status === 429) {
          setError(
            "Espera unos minutos antes de solicitar otro correo."
          );
        } else {
          setError(
            "No se pudo procesar la solicitud. Inténtalo más tarde."
          );
        }

        return;
      }

      setEnviado(true);
    } catch {
      setError("Error de conexión. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10 text-slate-900">

      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#064E3B] text-white">
          <BookOpen size={32} />
        </div>

        <div>
          <h1 className="text-[25px] font-bold leading-none text-[#064E3B]">
            BIBLIOTECA
          </h1>

          <p className="mt-1 text-[22px] font-bold leading-none text-[#059669]">
            SMART
          </p>
        </div>

      </div>

      <section className="w-full max-w-[410px] rounded-xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <Mail size={24} />
        </div>

        <h2 className="text-2xl font-bold tracking-tight">
          Recuperar contraseña
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Introduce el correo electrónico asociado a tu cuenta.
        </p>

        {enviado ? (

          <div
            role="status"
            className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4"
          >

            <div className="flex items-center gap-2 font-semibold text-emerald-800">
              <CheckCircle2 size={20} />
              Solicitud procesada
            </div>

            <p className="mt-3 text-sm leading-relaxed text-emerald-700">
              Si existe una cuenta asociada a ese correo,
              recibirás un enlace para restablecer tu contraseña.
              Revisa también la carpeta de spam.
            </p>

          </div>

        ) : (

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-5"
          >

            <div>

              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Correo electrónico
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Introduce tu correo electrónico"
                required
                disabled={loading}
                className="h-11 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
              />

            </div>

            {error && (

              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle size={18} className="shrink-0" />
                <span>{error}</span>
              </div>

            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#047857] text-sm font-semibold text-white transition hover:bg-[#064E3B] disabled:opacity-60"
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Enviando solicitud...
                </>
              ) : (
                "Enviar enlace de recuperación"
              )}

            </button>

          </form>

        )}

        <div className="mt-7 border-t border-slate-200 pt-5">

          <Link
            href="/login"
            className="flex items-center justify-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-900"
          >
            <ArrowLeft size={16} />
            Volver al inicio de sesión
          </Link>

        </div>

      </section>

      <footer className="mt-8 text-center">

        <p className="text-xs text-slate-500">
          © 2026 Biblioteca Smart
        </p>

        <p className="mt-1 text-[11px] text-slate-400">
          UPLA · Hackathon · Track Avanzado
        </p>

      </footer>

    </main>
  );
}
