"use client";

import { useEffect, useState } from "react";

import {
  Plus,
  RefreshCw,
  ArrowLeftRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import StatCard from "@/components/dashboard/StatCard";
import PrestamoForm from "@/components/prestamos/PrestamoForm";
import PrestamoTable from "@/components/prestamos/PrestamoTable";

import type { Libro } from "@/types/libro";

import type {
  Prestamo,
  PrestamoDatos,
  PrestamoVista,
  Lector,
} from "@/types/prestamo";

import {
  obtenerDatosPrestamos,
  registrarPrestamo,
  registrarDevolucion,
} from "@/services/prestamos.service";

export default function PrestamosPage() {
  const { usuario } = useAuth();

  const esAdmin = usuario?.rol === "Bibliotecario";

  const [prestamos, setPrestamos] = useState<Prestamo[]>([]);
  const [libros, setLibros] = useState<Libro[]>([]);
  const [lectores, setLectores] = useState<Lector[]>([]);

  const [loading, setLoading] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [filtro, setFiltro] = useState("todos");

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // CARGA INICIAL

  useEffect(() => {
    let activo = true;

    obtenerDatosPrestamos(esAdmin)
      .then((datos) => {
        if (!activo) return;

        setPrestamos(datos.prestamos);
        setLibros(datos.libros);
        setLectores(datos.lectores);
        setError("");
      })
      .catch(() => {
        if (activo) {
          setError("No se pudieron cargar los préstamos.");
        }
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => {
      activo = false;
    };
  }, [esAdmin, usuario?.id]);

  // ACTUALIZAR DATOS

  async function actualizarDatos() {
    setLoading(true);

    try {
      const datos = await obtenerDatosPrestamos(esAdmin);

      setPrestamos(datos.prestamos);
      setLibros(datos.libros);
      setLectores(datos.lectores);
      setError("");
    } catch {
      setError("No se pudo actualizar el listado.");
    } finally {
      setLoading(false);
    }
  }

  // REGISTRAR PRESTAMO

  async function guardar(datos: PrestamoDatos) {
    if (!esAdmin || ocupado) return;

    setOcupado(true);
    setError("");
    setMensaje("");

    try {
      await registrarPrestamo(datos);

      setMensaje("Préstamo registrado correctamente.");
      setFormOpen(false);

      await actualizarDatos();
    } catch {
      setError(
        "No se pudo registrar el préstamo. Verifica la disponibilidad, la fecha y los permisos."
      );
    } finally {
      setOcupado(false);
    }
  }

  // REGISTRAR DEVOLUCION

  async function devolver(prestamo: PrestamoVista) {
    if (!esAdmin || ocupado || formOpen) return;

    if (!window.confirm("¿Confirmar devolución del libro?")) {
      return;
    }

    setOcupado(true);
    setError("");
    setMensaje("");

    try {
      await registrarDevolucion(prestamo.id);

      setMensaje("Libro devuelto correctamente.");

      await actualizarDatos();
    } catch {
      setError("No se pudo registrar la devolución.");
    } finally {
      setOcupado(false);
    }
  }

  // CALCULAR ESTADOS

  const hoy = new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Lima",
  });

  const registros: PrestamoVista[] = prestamos.map(
    (item) => ({
      ...item,
      estadoVisible:
        item.estado === "devuelto"
          ? "devuelto"
          : item.fecha_limite < hoy
            ? "vencido"
            : "prestado",
    })
  );

  const activos = registros.filter(
    (item) => item.estadoVisible !== "devuelto"
  ).length;

  const devueltos = registros.filter(
    (item) => item.estadoVisible === "devuelto"
  ).length;

  const vencidos = registros.filter(
    (item) => item.estadoVisible === "vencido"
  ).length;

  const filtrados = registros.filter(
    (item) =>
      filtro === "todos" ||
      (filtro === "activos" &&
        item.estadoVisible !== "devuelto") ||
      item.estadoVisible === filtro
  );

  return (
    <>

      {/* ENCABEZADO */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-[30px] font-normal tracking-tight">
            {esAdmin
              ? "Gestión de préstamos"
              : "Mis préstamos"}
          </h1>

          <p className="mt-2 text-xs text-slate-500">
            Inicio / Préstamos
          </p>
        </div>

        {esAdmin && (
          <button
            disabled={ocupado || loading || formOpen}
            onClick={() => {
              setError("");
              setMensaje("");
              setFormOpen(true);
            }}
            className="flex items-center gap-2 rounded bg-[#047857] px-4 py-2.5 text-sm text-white hover:bg-[#064E3B] disabled:opacity-50"
          >
            <Plus size={17} />
            Nuevo préstamo
          </button>
        )}

      </div>

      {/* INDICADORES */}

      {!loading && !error && (
        <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            titulo="Total de préstamos"
            valor={prestamos.length}
            icono={ArrowLeftRight}
            color="text-blue-600"
          />

          <StatCard
            titulo="Préstamos activos"
            valor={activos}
            icono={Clock}
            color="text-amber-600"
          />

          <StatCard
            titulo="Libros devueltos"
            valor={devueltos}
            icono={CheckCircle2}
            color="text-emerald-700"
          />

          <StatCard
            titulo="Préstamos vencidos"
            valor={vencidos}
            icono={AlertCircle}
            color="text-red-600"
          />

        </section>
      )}

      {/* MENSAJES */}

      {mensaje && (
        <div
          role="status"
          className="mb-5 rounded border border-emerald-200 bg-emerald-50 p-3 text-emerald-700"
        >
          {mensaje}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded border border-red-200 bg-red-50 p-3 text-red-700"
        >
          {error}
        </div>
      )}

      {/* FORMULARIO */}

      {formOpen && esAdmin && (
        <PrestamoForm
          libros={libros}
          lectores={lectores}
          ocupado={ocupado}
          onSave={guardar}
          onClose={() => setFormOpen(false)}
        />
      )}

      {/* LISTADO */}

      <section className="rounded border border-slate-200 bg-white">

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">

          <h2 className="font-medium">
            Historial de préstamos
          </h2>

          <div className="flex flex-wrap gap-3">

            <select
              aria-label="Filtrar préstamos"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="todos">Todos los estados</option>
              <option value="activos">Activos</option>
              <option value="prestado">Prestados</option>
              <option value="devuelto">Devueltos</option>
              <option value="vencido">Vencidos</option>
            </select>

            <button
              disabled={loading || ocupado || formOpen}
              onClick={() => void actualizarDatos()}
              className="flex items-center gap-2 rounded border border-slate-200 px-3 py-2 text-xs hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Actualizar
            </button>

          </div>

        </header>

        {loading ? (
          <div className="flex justify-center p-12">
            <LoaderCircle
              size={30}
              className="animate-spin text-emerald-700"
            />
          </div>
        ) : (
          <PrestamoTable
            prestamos={filtrados}
            libros={libros}
            lectores={lectores}
            esAdmin={esAdmin}
            ocupado={ocupado || formOpen}
            onReturn={devolver}
          />
        )}

        <footer className="border-t border-slate-200 p-4 text-xs text-slate-500">
          Mostrando {filtrados.length} de {prestamos.length} préstamos.
        </footer>

      </section>
    </>
  );
}