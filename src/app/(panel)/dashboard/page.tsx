"use client";

import {
  BookOpen,
  BookCopy,
  ArrowLeftRight,
  Library,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useEstadisticas } from "@/hooks/useEstadisticas";

import StatCard from "@/components/dashboard/StatCard";

import CategoriaChart from "@/components/estadisticas/CategoriaChart";
import DisponibilidadChart from "@/components/estadisticas/DisponibilidadChart";

export default function DashboardPage() {
  const { usuario } = useAuth();

  const { datos, loading, error, actualizar } =
    useEstadisticas();

  const esAdmin = usuario?.rol === "Bibliotecario";

  return (
    <>

      {/* ENCABEZADO */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-[30px] font-normal tracking-tight">
            Dashboard
          </h1>

          <p className="mt-2 text-xs text-slate-500">
            Inicio / Dashboard
          </p>
        </div>

        <button
          disabled={loading}
          onClick={actualizar}
          className="flex items-center gap-2 rounded border border-slate-200 bg-white px-4 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Actualizar
        </button>

      </div>

      {/* BIENVENIDA */}

      <section className="mb-5 rounded border border-emerald-100 bg-emerald-50 p-5">

        <h2 className="text-lg font-medium text-[#064E3B]">
          Bienvenido, {usuario?.rol}
        </h2>

        <p className="mt-1 text-sm text-emerald-800">
          {esAdmin
            ? "Panel de administración bibliográfica."
            : "Consulta el catálogo y tus préstamos."}
        </p>

      </section>

      {loading ? (

        <div className="flex justify-center p-16">
          <LoaderCircle
            size={30}
            className="animate-spin text-emerald-700"
          />
        </div>

      ) : error || !datos ? (

        <div
          role="alert"
          className="rounded border border-red-200 bg-red-50 p-4 text-red-700"
        >
          {error || "No hay información disponible."}
        </div>

      ) : (

        <>

          {/* INDICADORES */}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              titulo="Libros registrados"
              valor={datos.totalLibros}
              icono={BookOpen}
              color="text-emerald-700"
            />

            <StatCard
              titulo="Ejemplares disponibles"
              valor={datos.ejemplaresDisponibles}
              icono={BookCopy}
              color="text-sky-600"
            />

            <StatCard
              titulo={esAdmin ? "Total de préstamos" : "Mis préstamos"}
              valor={datos.totalPrestamos}
              icono={ArrowLeftRight}
              color="text-violet-600"
            />

            <StatCard
              titulo="Préstamos activos"
              valor={datos.activos}
              icono={Library}
              color="text-amber-600"
            />

          </section>

          {/* INVENTARIO */}

          {esAdmin && (
            <section className="mt-5 rounded border border-slate-200 bg-white p-5">

              <h2 className="font-medium">
                Resumen de ejemplares
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">

                <div>
                  <p className="text-xs text-slate-500">
                    Ejemplares disponibles
                  </p>

                  <p className="mt-2 text-2xl font-semibold text-emerald-700">
                    {datos.ejemplaresDisponibles}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Ejemplares prestados
                  </p>

                  <p className="mt-2 text-2xl font-semibold text-sky-700">
                    {datos.activos}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Total de ejemplares
                  </p>

                  <p className="mt-2 text-2xl font-semibold">
                    {datos.ejemplaresDisponibles + datos.activos}
                  </p>
                </div>

              </div>

            </section>
          )}

          {/* GRAFICOS */}

          <section className="mt-5 grid gap-5 xl:grid-cols-2">

            <CategoriaChart
              datos={datos.porCategoria}
            />

            <DisponibilidadChart
              datos={datos.disponibilidad}
            />

          </section>

        </>

      )}

    </>
  );
}