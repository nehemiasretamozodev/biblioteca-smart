"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  UserPlus,
  CheckCircle2,
} from "lucide-react";

import { registrarLector } from "@/services/auth.service";

export default function RegistroForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (cargando) return;

    setError("");
    setExito("");

    if (password.length < 12) {
      setError("La contraseña debe tener al menos 12 caracteres.");
      return;
    }

    if (password !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);

    try {
      const data = await registrarLector(email, password);

      setExito(
        data.session
          ? "Registro procesado. Puedes ingresar al sistema."
          : "Revisa tu correo para confirmar tu cuenta."
      );

      setPassword("");
      setConfirmar("");
    } catch {
      setError(
        "No se pudo completar el registro. Revisa tus datos o inténtalo más tarde."
      );
    } finally {
      setCargando(false);
    }
  }

  const estiloInput =
    "w-full rounded-md border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {error && (
        <div role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {exito && (
        <div role="status" className="flex gap-2 rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 size={20} />
          {exito}
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
          Correo electrónico
        </label>

        <div className="relative">
          <Mail className="absolute left-3 top-3.5 text-slate-400" size={18} />

          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={estiloInput}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
          Contraseña
        </label>

        <div className="relative">
          <LockKeyhole className="absolute left-3 top-3.5 text-slate-400" size={18} />

          <input
            id="password"
            type={mostrar ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Mínimo 12 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${estiloInput} pr-12`}
            minLength={12}
            required
          />

          <button
            type="button"
            aria-label={mostrar ? "Ocultar contraseña" : "Mostrar contraseña"}
            onClick={() => setMostrar(!mostrar)}
            className="absolute right-3 top-3.5 text-slate-500"
          >
            {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="confirmar" className="mb-2 block text-sm font-medium text-slate-700">
          Confirmar contraseña
        </label>

        <div className="relative">
          <LockKeyhole className="absolute left-3 top-3.5 text-slate-400" size={18} />

          <input
            id="confirmar"
            type={mostrar ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Repite tu contraseña"
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            className={estiloInput}
            required
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={cargando || Boolean(exito)}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-[#047857] py-3 font-medium text-white transition hover:bg-emerald-800 disabled:opacity-60"
      >
        <UserPlus size={18} />
        {cargando ? "Creando cuenta..." : "Crear cuenta"}
      </button>

      <p className="text-center text-sm text-slate-600">
        ¿Ya tienes una cuenta?{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-700 hover:underline"
        >
          Iniciar sesión
        </Link>
      </p>

    </form>
  );
}