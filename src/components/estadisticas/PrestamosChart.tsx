"use client";

import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { DatoGrafico } from "@/utils/estadisticas";

export default function PrestamosChart({
  datos,
}: {
  datos: DatoGrafico[];
}) {
  const colores = [
    "#0284c7",
    "#059669",
    "#dc2626",
  ];

  return (
    <section className="min-w-0 rounded border border-slate-200 bg-white">

      <header className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-medium">
          Estados de préstamos
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Prestados, devueltos y vencidos
        </p>
      </header>

      <div className="p-4">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={datos}>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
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

            <Bar
              dataKey="total"
              name="Préstamos"
              radius={[4, 4, 0, 0]}
              maxBarSize={60}
              isAnimationActive={false}
            >
              {datos.map((item, index) => (
                <Cell
                  key={item.nombre}
                  fill={colores[index % colores.length]}
                />
              ))}
            </Bar>

          </BarChart>
        </ResponsiveContainer>
      </div>

    </section>
  );
}