import { Undo2 } from "lucide-react";

import type { Libro } from "@/types/libro";

import type {
  Lector,
  PrestamoVista,
} from "@/types/prestamo";

interface Props {
  prestamos: PrestamoVista[];
  libros: Libro[];
  lectores: Lector[];
  esAdmin: boolean;
  ocupado: boolean;
  onReturn: (prestamo: PrestamoVista) => void;
}

export default function PrestamoTable({
  prestamos,
  libros,
  lectores,
  esAdmin,
  ocupado,
  onReturn,
}: Props) {
  const colores = {
    prestado: "bg-blue-50 text-blue-700",
    devuelto: "bg-emerald-50 text-emerald-700",
    vencido: "bg-red-50 text-red-700",
  };

  return (
    <div className="overflow-x-auto">

      <table className="w-full min-w-[760px] text-left text-[13px]">

        <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
          <tr>
            <th className="p-4 font-medium">Libro</th>

            {esAdmin && (
              <th className="p-4 font-medium">Lector</th>
            )}

            <th className="p-4 font-medium">
              Fecha de préstamo
            </th>

            <th className="p-4 font-medium">
              Fecha límite
            </th>

            <th className="p-4 font-medium">
              Devolución
            </th>

            <th className="p-4 font-medium">Estado</th>

            {esAdmin && (
              <th className="p-4 font-medium">
                Acciones
              </th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">

          {prestamos.length === 0 && (
            <tr>
              <td
                colSpan={esAdmin ? 7 : 5}
                className="p-10 text-center text-slate-500"
              >
                No hay préstamos registrados.
              </td>
            </tr>
          )}

          {prestamos.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50">

              <td className="p-4 font-medium">
                {libros.find(
                  (libro) => libro.id === item.libro_id
                )?.titulo || "Libro no disponible"}
              </td>

              {esAdmin && (
                <td className="p-4">
                  {lectores.find(
                    (lector) =>
                      lector.id === item.usuario_id
                  )?.email || "Usuario registrado"}
                </td>
              )}

              <td className="p-4">
                {item.fecha_prestamo}
              </td>

              <td className="p-4">
                {item.fecha_limite}
              </td>

              <td className="p-4">
                {item.fecha_devolucion || "—"}
              </td>

              <td className="p-4">
                <span
                  className={`rounded px-2 py-1 text-xs capitalize ${
                    colores[item.estadoVisible]
                  }`}
                >
                  {item.estadoVisible}
                </span>
              </td>

              {esAdmin && (
                <td className="p-4">

                  {item.estado !== "devuelto" ? (
                    <button
                      disabled={ocupado}
                      onClick={() => onReturn(item)}
                      className="flex items-center gap-2 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                    >
                      <Undo2 size={15} />
                      Devolver
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">
                      Finalizado
                    </span>
                  )}

                </td>
              )}

            </tr>
          ))}

        </tbody>
      </table>
    </div>
  );
}