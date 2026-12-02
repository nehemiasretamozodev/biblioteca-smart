import {
  FolderOpen,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Categoria } from "@/types/categoria";

interface CategoriaTableProps {
  categorias: Categoria[];
  esAdmin: boolean;
  ocupado: boolean;
  onEdit: (categoria: Categoria) => void;
  onDelete: (categoria: Categoria) => void;
}

export default function CategoriaTable({
  categorias,
  esAdmin,
  ocupado,
  onEdit,
  onDelete,
}: CategoriaTableProps) {
  return (
    <div className="overflow-x-auto">

      <table className="w-full min-w-[600px] text-left text-[13px]">

        {/* CABECERA */}

        <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">

          <tr>

            <th className="p-4 font-medium">
              N.º
            </th>

            <th className="p-4 font-medium">
              Categoría
            </th>

            <th className="p-4 font-medium">
              Descripción
            </th>

            {esAdmin && (
              <th className="p-4 font-medium">
                Acciones
              </th>
            )}

          </tr>

        </thead>

        {/* REGISTROS */}

        <tbody className="divide-y divide-slate-100">

          {categorias.length === 0 && (
            <tr>
              <td
                colSpan={esAdmin ? 4 : 3}
                className="p-10 text-center text-slate-500"
              >
                No se encontraron categorías.
              </td>
            </tr>
          )}

          {categorias.map((categoria, index) => (

            <tr
              key={categoria.id}
              className="hover:bg-slate-50"
            >

              <td className="p-4 text-slate-500">
                {index + 1}
              </td>

              <td className="p-4">

                <div className="flex items-center gap-3">

                  <div className="rounded bg-emerald-50 p-2 text-emerald-700">
                    <FolderOpen size={18} />
                  </div>

                  <span className="font-medium">
                    {categoria.nombre}
                  </span>

                </div>

              </td>

              <td className="p-4 text-slate-600">
                {categoria.descripcion ||
                  "Sin descripción"}
              </td>

              {esAdmin && (
                <td className="p-4">

                  <div className="flex items-center gap-2">

                    <button
                      title="Editar categoría"
                      aria-label={`Editar ${categoria.nombre}`}
                      disabled={ocupado}
                      onClick={() => onEdit(categoria)}
                      className="rounded p-2 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      title="Eliminar categoría"
                      aria-label={`Eliminar ${categoria.nombre}`}
                      disabled={ocupado}
                      onClick={() => onDelete(categoria)}
                      className="rounded p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                </td>
              )}

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}