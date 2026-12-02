import { BookOpen, Pencil, Trash2 } from "lucide-react";

import type { Libro, Categoria } from "@/types/libro";

interface LibroTableProps {
  libros: Libro[];
  categorias: Categoria[];
  esAdmin: boolean;
  ocupado: boolean;
  onEdit: (libro: Libro) => void;
  onDelete: (libro: Libro) => void;
}

export default function LibroTable({
  libros,
  categorias,
  esAdmin,
  ocupado,
  onEdit,
  onDelete,
}: LibroTableProps) {
  return (
    <div className="overflow-x-auto">

      <table className="w-full min-w-[780px] text-left text-[13px]">

        <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">

          <tr>
            <th className="p-4 font-medium">Libro</th>
            <th className="p-4 font-medium">Autor</th>
            <th className="p-4 font-medium">ISBN</th>
            <th className="p-4 font-medium">Categoría</th>
            <th className="p-4 font-medium">Ejemplares</th>
            <th className="p-4 font-medium">Estado</th>

            {esAdmin && (
              <th className="p-4 font-medium">Acciones</th>
            )}
          </tr>

        </thead>

        <tbody className="divide-y divide-slate-100">

          {libros.length === 0 && (
            <tr>
              <td
                colSpan={esAdmin ? 7 : 6}
                className="p-10 text-center text-slate-500"
              >
                No se encontraron libros.
              </td>
            </tr>
          )}

          {libros.map((libro) => {
            const disponible =
              libro.cantidad > 0 &&
              libro.estado === "disponible";

            return (
              <tr key={libro.id} className="hover:bg-slate-50">

                <td className="p-4">
                  <div className="flex items-center gap-3">

                    <div className="rounded bg-emerald-50 p-2 text-emerald-700">
                      <BookOpen size={18} />
                    </div>

                    <span className="font-medium">
                      {libro.titulo}
                    </span>

                  </div>
                </td>

                <td className="p-4">{libro.autor}</td>

                <td className="p-4">{libro.isbn || "—"}</td>

                <td className="p-4">
                  {categorias.find(
                    (item) => item.id === libro.categoria_id
                  )?.nombre || "Sin categoría"}
                </td>

                <td className="p-4">{libro.cantidad}</td>

                <td className="p-4">

                  <span
                    className={`whitespace-nowrap rounded px-2 py-1 text-[11px] ${
                      disponible
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {disponible
                      ? "Disponible"
                      : "No disponible"}
                  </span>

                </td>

                {esAdmin && (
                  <td className="p-4">

                    <div className="flex items-center gap-2">

                      <button
                        title="Editar libro"
                        aria-label={`Editar ${libro.titulo}`}
                        disabled={ocupado}
                        onClick={() => onEdit(libro)}
                        className="rounded p-2 text-emerald-700 hover:bg-emerald-50"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Eliminar libro"
                        aria-label={`Eliminar ${libro.titulo}`}
                        disabled={ocupado}
                        onClick={() => onDelete(libro)}
                        className="rounded p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </td>
                )}

              </tr>
            );
          })}

        </tbody>

      </table>

    </div>
  );
}