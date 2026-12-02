"use client";

import { useAuth } from "@/hooks/useAuth";

import ConfigSection from "@/components/configuracion/ConfigSection";

export default function ConfiguracionPage() {
  const { usuario } = useAuth();

  const esAdmin = usuario?.rol === "Bibliotecario";

  return (
    <>
      {/* ENCABEZADO */}

      <div className="mb-6">
        <h1 className="text-[30px] font-normal tracking-tight">
          Configuración
        </h1>

        <p className="mt-2 text-xs text-slate-500">
          Inicio / Configuración
        </p>
      </div>

      {/* CONFIGURACION POR COLUMNAS */}

      <div className="grid items-start gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

        {/* COLUMNA 1 */}

        <div className="space-y-6">

          <ConfigSection
            titulo="Panel"
            opciones={[
              {
                nombre: "Ir al dashboard",
                href: "/dashboard",
              },
            ]}
          />

          <ConfigSection
            titulo="Reportes"
            opciones={[
              {
                nombre: esAdmin
                  ? "Estadísticas generales"
                  : "Mis estadísticas",
                href: "/estadisticas",
              },
            ]}
          />

        </div>

        {/* COLUMNA 2 */}

        <div className="space-y-6">

          <ConfigSection
            titulo="Biblioteca"
            opciones={[
              {
                nombre: esAdmin
                  ? "Gestión de libros"
                  : "Lista de libros",
                href: "/libros",
              },
              {
                nombre: "Catálogo visual",
                href: "/catalogo",
              },
              {
                nombre: "Categorías de libros",
                href: "/categorias",
              },
            ]}
          />

        </div>

        {/* COLUMNA 3 */}

        <div className="space-y-6">

          <ConfigSection
            titulo="Operaciones"
            opciones={[
              {
                nombre: esAdmin
                  ? "Préstamos y devoluciones"
                  : "Mis préstamos",
                href: "/prestamos",
              },
            ]}
          />

          <ConfigSection
            titulo="Mi cuenta"
            opciones={[
              {
                nombre: "Mi perfil",
                href: "/perfil",
              },
              {
                nombre: "Cambiar contraseña",
                href: "/seguridad",
              },
            ]}
          />

        </div>

      </div>

      {/* INFORMACION DEL SISTEMA */}

      <section className="mt-8 max-w-md border border-slate-200 bg-white">

        <header className="border-b border-slate-200 px-4 py-3 font-medium">
          Información del sistema
        </header>

        <div className="divide-y divide-slate-100 text-[13px]">

          <div className="flex justify-between gap-3 p-4">
            <span className="text-slate-500">
              Aplicación
            </span>

            <span>Biblioteca Smart</span>
          </div>

          <div className="flex justify-between gap-3 p-4">
            <span className="text-slate-500">
              Versión
            </span>

            <span>1.0.0</span>
          </div>

          <div className="flex justify-between gap-3 p-4">
            <span className="text-slate-500">
              Rol actual
            </span>

            <span>{usuario?.rol}</span>
          </div>

          <div className="flex justify-between gap-3 p-4">
            <span className="text-slate-500">
              Base de datos
            </span>

            <span>PostgreSQL / Supabase</span>
          </div>

        </div>

      </section>
    </>
  );
}