import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  titulo: string;
  valor: number;
  icono: LucideIcon;
  color: string;
}

export default function StatCard({
  titulo,
  valor,
  icono: Icono,
  color,
}: StatCardProps) {
  return (
    <article className="rounded border border-slate-200 bg-white p-5">

      <div className="flex items-center justify-between">

        <span className="text-xs text-slate-500">
          {titulo}
        </span>

        <Icono
          size={22}
          className={color}
        />

      </div>

      <p className="mt-3 text-[28px] font-semibold text-slate-700">
        {valor}
      </p>

    </article>
  );
}