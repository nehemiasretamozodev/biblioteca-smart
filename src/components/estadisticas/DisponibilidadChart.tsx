"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import type { DatoGrafico } from "@/utils/estadisticas";

export default function DisponibilidadChart({
  datos,
}: {
  datos: DatoGrafico[];
}) {
  const colores = ["#059669", "#cbd5e1"];

  const total = datos.reduce(
    (suma, item) => suma + item.total,
    0
  );

  const porcentaje = total
    ? Math.round((datos[0].total / total) * 100)
    : 0;

  return (
    <section className="min-w-0 rounded border border-slate-200 bg-white">

      <header className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-medium">
          Disponibilidad del catálogo
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Títulos disponibles y no disponibles
        </p>
      </header>

      <div className="p-4">

        {total > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={datos}
                dataKey="total"
                nameKey="nombre"
                innerRadius={62}
                outerRadius={90}
                paddingAngle={3}
                isAnimationActive={false}
              >
                {datos.map((item, index) => (
                  <Cell
                    key={item.nombre}
                    fill={colores[index % colores.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[250px] items-center justify-center text-slate-400">
            No hay libros registrados.
          </div>
        )}

        <div className="text-center">
          <p className="text-2xl font-semibold text-emerald-700">
            {porcentaje}%
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Títulos disponibles
          </p>
        </div>

      </div>
    </section>
  );
}