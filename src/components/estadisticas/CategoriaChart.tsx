"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { DatoGrafico } from "@/utils/estadisticas";

export default function CategoriaChart({
  datos,
}: {
  datos: DatoGrafico[];
}) {
  return (
    <section className="min-w-0 rounded border border-slate-200 bg-white">

      <header className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-medium">
          Libros por categoría
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Distribución de títulos registrados
        </p>
      </header>

      <div className="p-4">
        <ResponsiveContainer
          width="100%"
          height={Math.max(280, datos.length * 34)}
        >
          <BarChart
            data={datos}
            layout="vertical"
            margin={{ top: 10, right: 20, bottom: 10, left: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
              stroke="#e2e8f0"
            />

            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fontSize: 11 }}
            />

            <YAxis
              type="category"
              dataKey="nombre"
              width={115}
              tick={{ fontSize: 11 }}
            />

            <Tooltip />

            <Bar
              dataKey="total"
              name="Libros"
              fill="#059669"
              radius={[0, 4, 4, 0]}
              barSize={17}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </section>
  );
}