"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { DatoGrafico } from "@/utils/estadisticas";

export default function MensualChart({
  datos,
}: {
  datos: DatoGrafico[];
}) {
  return (
    <section className="min-w-0 rounded border border-slate-200 bg-white">

      <header className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-medium">
          Evolución de préstamos
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Actividad de los últimos seis meses
        </p>
      </header>

      <div className="p-4">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={datos}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e2e8f0"
              vertical={false}
            />

            <XAxis
              dataKey="nombre"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              allowDecimals={false}
              width={35}
              tick={{ fontSize: 11 }}
            />

            <Tooltip />

            <Area
              type="linear"
              dataKey="total"
              name="Préstamos"
              stroke="#047857"
              strokeWidth={2}
              fill="#d1fae5"
              dot={{ r: 3 }}
              isAnimationActive={false}
            />

          </AreaChart>
        </ResponsiveContainer>
      </div>

    </section>
  );
}