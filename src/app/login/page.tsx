"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  BookOpen,
  Eye,
  EyeOff,
  LoaderCircle,
  ShieldCheck,
  AlertCircle,
  UserPlus,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        if (loginError.code === "email_not_confirmed") {
          setError(
            "Debes confirmar tu correo electrónico antes de iniciar sesión."
          );
        } else if (loginError.status === 429) {
          setError(
            "Demasiados intentos. Espera unos minutos e inténtalo nuevamente."
          );
        } else {
          setError(
            "No se pudo iniciar sesión. Verifica tus credenciales."
          );
        }

        return;
      }

      router.replace("/dashboard");
    } catch {
      setError(
        "Error de conexión. Inténtalo nuevamente."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10 text-[#0F172A]">

      {/* LOGO INSTITUCIONAL */}

      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#064E3B] text-white">

          <BookOpen size={32} strokeWidth={1.8} />

        </div>

        <div>

          <h1 className="text-[25px] font-bold leading-none tracking-tight text-[#064E3B]">
            BIBLIOTECA
          </h1>

          <p className="mt-1 text-[22px] font-bold leading-none tracking-wide text-[#059669]">
            SMART
          </p>

        </div>

      </div>

      {/* TARJETA PRINCIPAL */}

      <section className="w-full max-w-[410px] rounded-xl border border-slate-200 bg-white px-7 py-8 shadow-sm sm:px-9">

        {/* ENCABEZADO */}

        <header className="mb-7">

          <h2 className="text-[25px] font-bold tracking-tight text-[#0F172A]">
            Bienvenido de nuevo
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Introduce tus datos para continuar.
          </p>

        </header>

        {/* FORMULARIO */}

        <form onSubmit={handleLogin} className="space-y-5">

          {/* CORREO ELECTRÓNICO */}

          <div>

            <label
              htmlFor="email"
              className="mb-2 block text-[13px] font-medium text-slate-700"
            >
              Correo electrónico
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Introduce tu correo electrónico"
              autoComplete="email"
              required
              disabled={loading}
              className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#059669] focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
            />

          </div>

          {/* CONTRASEÑA */}

          <div>

            <label
              htmlFor="password"
              className="mb-2 block text-[13px] font-medium text-slate-700"
            >
              Contraseña
            </label>

            <div className="relative">

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Introduce tu contraseña"
                autoComplete="current-password"
                required
                disabled={loading}
                className="h-11 w-full rounded-md border border-slate-300 bg-white pl-3 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#059669] focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                aria-pressed={showPassword}
                disabled={loading}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-[#064E3B]"
              >

                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}

              </button>

            </div>

            {/* RECUPERACIÓN DE CONTRASEÑA */}

            <div className="mt-3 flex justify-end">
  <Link
    href="/recuperar-contrasena"
    className="text-xs font-medium text-[#047857] transition hover:text-[#064E3B] hover:underline"
  >
    ¿Olvidaste tu contraseña?
  </Link>
</div>

          </div>

          {/* MENSAJE DE ERROR */}

          {error && (

            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-[13px] text-red-700"
            >

              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>{error}</span>

            </div>

          )}

          {/* BOTÓN PRINCIPAL */}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#047857] text-sm font-semibold text-white transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:opacity-60"
          >

            {loading ? (

              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

                Iniciando sesión...
              </>

            ) : (

              "Iniciar sesión"

            )}

          </button>

        </form>

        {/* SEPARADOR */}

        <div className="my-6 flex items-center gap-3">

          <div className="h-px flex-1 bg-slate-200" />

          <span className="text-xs text-slate-400">
            ¿Eres nuevo aquí?
          </span>

          <div className="h-px flex-1 bg-slate-200" />

        </div>

        {/* REGISTRO DE LECTORES */}

        <div className="space-y-3">

          <Link
            href="/registro"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#059669] bg-white text-sm font-semibold text-[#047857] transition hover:bg-emerald-50"
          >

            <UserPlus size={18} />

            Crear cuenta de lector

          </Link>

          <p className="text-center text-xs leading-relaxed text-slate-500">
            Regístrate para acceder a los servicios de
            Biblioteca Smart.
          </p>

        </div>

        {/* INFORMACIÓN DE AUTENTICACIÓN */}

        <div className="mt-6 flex items-center justify-center gap-2 rounded-md border border-emerald-100 bg-emerald-50 px-3 py-3 text-[13px] text-[#064E3B]">

          <ShieldCheck
            size={18}
            className="shrink-0 text-[#059669]"
          />

          Autenticación con Supabase

        </div>

        {/* AYUDA */}

        <div className="mt-6 text-center">

          <p className="text-xs text-slate-500">
            ¿Necesitas ayuda?
          </p>

          <p className="mt-1.5 text-xs font-medium text-[#0284C7]">
            Comunícate con el administrador.
          </p>

        </div>

      </section>

      {/* PIE DE PÁGINA */}

      <footer className="mt-8 text-center">

        <p className="text-xs text-slate-500">
          © 2026 Biblioteca Smart
        </p>

        <p className="mt-1.5 text-[11px] text-slate-400">
          UPLA · Hackathon · Track Avanzado
        </p>

      </footer>

    </main>
  );
}