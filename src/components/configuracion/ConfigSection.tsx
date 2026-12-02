import Link from "next/link";

interface ConfigSectionProps {
  titulo: string;
  opciones: {
    nombre: string;
    href: string;
  }[];
}

export default function ConfigSection({
  titulo,
  opciones,
}: ConfigSectionProps) {
  return (
    <section>
      <h2 className="mb-3 text-[13px] font-medium uppercase text-slate-500">
        {titulo}
      </h2>

      <div className="divide-y divide-slate-100 border border-slate-200 bg-white">
        {opciones.map((opcion) => (
          <Link
            key={opcion.href}
            href={opcion.href}
            className="block px-4 py-3 text-[13px] text-[#047857] transition hover:bg-emerald-50"
          >
            {opcion.nombre}
          </Link>
        ))}
      </div>
    </section>
  );
}