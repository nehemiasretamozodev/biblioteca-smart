"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ChevronDown,
  UserRound,
  ShieldCheck,
  Settings,
  LogOut,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

export default function UserMenu() {
  const { usuario, cerrarSesion } = useAuth();

  const [open, setOpen] = useState(false);

  const opciones = [
    {
      nombre: "Mis datos",
      descripcion: "Mi perfil y datos personales",
      href: "/perfil",
      icono: UserRound,
    },
    {
      nombre: "Seguridad",
      descripcion: "Cambiar contraseña",
      href: "/seguridad",
      icono: ShieldCheck,
    },
    {
      nombre: "Configuración",
      descripcion: "Opciones del sistema",
      href: "/configuracion",
      icono: Settings,
    },
  ];

  async function salir() {
    try {
      await cerrarSesion();
    } catch {
      window.alert("No se pudo cerrar la sesión.");
    }
  }

  return (
    <div className="relative">

      {/* AVATAR */}

      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Menú de usuario"
        className="relative z-20 flex items-center gap-3"
      >
        <span className="hidden text-[13px] sm:block">
          Hola, {usuario?.rol}
        </span>

        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#059669] font-semibold text-white">
          {usuario?.rol.charAt(0)}
        </span>

        <ChevronDown
          size={14}
          className="text-slate-400"
        />
      </button>

      {/* MENU DESPLEGABLE */}

      {open && (
        <>
          <button
            aria-label="Cerrar menú de usuario"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default!"
          />

          <div className="absolute right-0 top-12 z-30 w-[290px] max-w-[90vw] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">

            <div className="flex items-center gap-3 border-b border-slate-100 p-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#059669] font-semibold text-white">
                {usuario?.rol.charAt(0)}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {usuario?.rol}
                </p>

                <p className="break-all text-xs text-slate-500">
                  {usuario?.email}
                </p>
              </div>

            </div>

            {opciones.map((item) => {
              const Icono = item.icono;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex gap-3 border-b border-slate-100 p-4 hover:bg-slate-50"
                >
                  <Icono
                    size={18}
                    className="shrink-0 text-emerald-600"
                  />

                  <div>
                    <p className="text-sm font-medium">
                      {item.nombre}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {item.descripcion}
                    </p>
                  </div>
                </Link>
              );
            })}

            <button
              onClick={salir}
              className="flex w-full gap-3 p-4 text-left hover:bg-red-50"
            >
              <LogOut
                size={18}
                className="text-red-500"
              />

              <div>
                <p className="text-sm font-medium">
                  Cerrar sesión
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Salir del sistema
                </p>
              </div>
            </button>

            <div className="bg-slate-50 px-4 py-3 text-[11px] text-slate-400">
              Biblioteca Smart System
            </div>

          </div>
        </>
      )}

    </div>
  );
}