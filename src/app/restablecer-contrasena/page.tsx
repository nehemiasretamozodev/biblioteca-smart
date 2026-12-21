"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

import {
  BookOpen,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

export default function RestablecerContrasenaPage() {
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrar, setMostrar] = useState(false);

  const [verificando, setVerificando] = useState(true);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [completado, setCompletado] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((evento, sesion) => {
      if (!activo) return;

      if (evento === "PASSWORD_RECOVERY" && sesion) {
        setUsuarioId(sesion.user.id);
        setVerificando(false);
        setError("");
      }

      if (evento === "SIGNED_OUT") {
        setUsuarioId(null);
      }
    });

    const temporizador = window.setTimeout(() => {
      if (activo) {
        setVerificando(false);
      }
    }, 5000);

    return () => {
      activo = false;
      window.clearTimeout(temporizador);
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!usuarioId || loading || completado) return;

    setError("");

    if (password.length < 12) {
      setError(
        "La contraseña debe tener al menos 12 caracteres."
      );
      return;
    }

    if (password !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user || user.id !== usuarioId) {
        setUsuarioId(null);
        setError(
          "La sesión de recuperación ya no es válida."
        );
        return;
      }

      const { error: updateError } =
        await supabase.auth.updateUser({
          password,
        });

      if (updateError) {
        if (updateError.code === "same_password") {
          setError(
            "Utiliza una contraseña diferente a la anterior."
          );
        } else {
          setError(
            "No se pudo actualizar la contraseña. Solicita un nuevo enlace si el problema continúa."
          );
        }

        return;
      }

      setPassword("");
      setConfirmar("");
      setCompletado(true);

      const { error: signOutError } =
        await supabase.auth.signOut({
          scope: "global",
        });

      if (signOutError) {
        setError(
          "La contraseña fue actualizada, pero no se pudieron cerrar todas las sesiones."
        );
      }

    } catch {
      setError(
        "Error de conexión. Comprueba tu acceso antes de volver a intentarlo."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10 text-slate-900">

      {/* LOGO */}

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

      {/* TARJETA PRINCIPAL */}

      <section className="w-full max-w-[410px] rounded-xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <LockKeyhole size={24} />
        </div>

        <h2 className="text-2xl font-bold tracking-tight">
          Restablecer contraseña
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Establece una nueva contraseña para proteger tu cuenta.
        </p>

        {/* VERIFICACIÓN */}

        {verificando && !completado && (

          <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-500">

            <LoaderCircle
              size={22}
              className="animate-spin text-emerald-600"
            />

            Verificando enlace...

          </div>

        )}

        {/* ENLACE INVÁLIDO */}

        {!verificando && !usuarioId && !completado && (

          <div className="mt-6 space-y-4">

            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >

              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle size={19} />
                Enlace no válido
              </div>

              <p className="mt-2 leading-relaxed">
                El enlace de recuperación es inválido,
                ha expirado o ya fue utilizado.
              </p>

            </div>

            <Link
              href="/recuperar-contrasena"
              className="flex h-11 items-center justify-center rounded-md bg-[#047857] text-sm font-semibold text-white hover:bg-[#064E3B]"
            >
              Solicitar nuevo enlace
            </Link>

          </div>

        )}

        {/* CONTRASEÑA ACTUALIZADA */}

        {completado && (

          <div
            role="status"
            className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4"
          >

            <div className="flex items-center gap-2 font-semibold text-emerald-800">
              <CheckCircle2 size={22} />
              Contraseña actualizada
            </div>

            <p className="mt-3 text-sm leading-relaxed text-emerald-700">
              Tu contraseña se ha actualizado correctamente.
              Ya puedes iniciar sesión con tu nueva contraseña.
            </p>

          </div>

        )}

        {/* FORMULARIO */}

        {!verificando && usuarioId && !completado && (

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-5"
          >

            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Nueva contraseña
              </label>

              <div className="relative">

                <input
                  id="password"
                  type={mostrar ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Introduce tu nueva contraseña"
                  minLength={12}
                  required
                  disabled={loading}
                  className="h-11 w-full rounded-md border border-slate-300 pl-3 pr-11 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />

                <button
                  type="button"
                  onClick={() => setMostrar(!mostrar)}
                  aria-label={
                    mostrar
                      ? "Ocultar contraseñas"
                      : "Mostrar contraseñas"
                  }
                  aria-pressed={mostrar}
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                >

                  {mostrar ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}

                </button>

              </div>

            </div>

            <div>

              <label
                htmlFor="confirmar"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Confirmar contraseña
              </label>

              <input
                id="confirmar"
                type={mostrar ? "text" : "password"}
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                autoComplete="new-password"
                placeholder="Repite tu nueva contraseña"
                minLength={12}
                required
                disabled={loading}
                className="h-11 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />

            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">

              Utiliza al menos 12 caracteres y una contraseña
              diferente a la de tus otras cuentas.

            </div>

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
                  Actualizando...
                </>

              ) : (

                "Guardar nueva contraseña"

              )}

            </button>

          </form>

        )}

        {/* ERRORES */}

        {error && (

          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >

            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>

          </div>

        )}

        {/* VOLVER AL LOGIN */}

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