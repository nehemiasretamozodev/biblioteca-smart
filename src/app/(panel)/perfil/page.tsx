"use client";

import { UserRound, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function PerfilPage() {
  const { usuario } = useAuth();

  return (
    <>

      <div className="mb-6">

        <h1 className="text-[30px] font-normal">
          Mi perfil
        </h1>

        <p className="mt-2 text-xs text-slate-500">
          Inicio / Mi perfil
        </p>

      </div>

      <section className="max-w-2xl rounded border border-slate-200 bg-white">

        <div className="flex items-center gap-3 border-b border-slate-100 p-5">

          <UserRound className="text-emerald-700" />

          <h2 className="font-medium">
            Información de mi cuenta
          </h2>

        </div>

        <div className="space-y-5 p-6">

          <div>

            <label
              htmlFor="email"
              className="mb-2 block text-xs text-slate-500"
            >
              Correo electrónico
            </label>

            <input
              id="email"
              value={usuario?.email || ""}
              readOnly
              className="w-full rounded border border-slate-200 bg-slate-50 p-3"
            />

          </div>

          <div>

            <label
              htmlFor="rol"
              className="mb-2 block text-xs text-slate-500"
            >
              Rol del usuario
            </label>

            <input
              id="rol"
              value={usuario?.rol || ""}
              readOnly
              className="w-full rounded border border-slate-200 bg-slate-50 p-3"
            />

          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-700">

            <ShieldCheck size={18} />

            Cuenta autenticada mediante Supabase

          </div>

        </div>

      </section>

    </>
  );
}