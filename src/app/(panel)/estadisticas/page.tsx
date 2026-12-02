"use client";

import {
  BookOpen,
  BookCopy,
  ArrowLeftRight,
  AlertCircle,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useEstadisticas } from "@/hooks/useEstadisticas";

import StatCard from "@/components/dashboard/StatCard";

import CategoriaChart from "@/components/estadisticas/CategoriaChart";
import DisponibilidadChart from "@/components/estadisticas/DisponibilidadChart";
import PrestamosChart from "@/components/estadisticas/PrestamosChart";
import MensualChart from "@/components/estadisticas/MensualChart";

export default function EstadisticasPage() {
  const { usuario } = useAuth();

  const { datos, error, loading, actualizar } =
    useEstadisticas();

  const esAdmin = usuario?.rol === "Bibliotecario";

  return (
    <>

      {/* ENCABEZADO */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-[30px] font-normal tracking-tight">
            Estadísticas y reportes
          </h1>

          <p className="mt-2 text-xs text-slate-500">
            Inicio / Estadísticas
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

      <p className="mb-5 text-sm text-slate-500">
        {esAdmin
          ? "Indicadores generales de la biblioteca."
          : "Indicadores del catálogo y de tus préstamos personales."}
      </p>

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

          <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              titulo="Títulos registrados"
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
              titulo="Préstamos vencidos"
              valor={datos.vencidos}
              icono={AlertCircle}
              color="text-red-600"
            />

          </section>

          {/* GRAFICOS */}

          <div className="grid gap-5 xl:grid-cols-2">

            <CategoriaChart
              datos={datos.porCategoria}
            />

            <DisponibilidadChart
              datos={datos.disponibilidad}
            />

            <PrestamosChart
              datos={datos.estados}
            />

            <MensualChart
              datos={datos.mensual}
            />

          </div>

        </>

      )}

    </>
  );
}