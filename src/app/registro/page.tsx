import { BookOpen, ShieldCheck } from "lucide-react";
import RegistroForm from "@/components/auth/RegistroForm";

export default function RegistroPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">

      <div className="w-full max-w-[440px]">

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-[#047857] text-white shadow-sm">
            <BookOpen size={32} />
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            BIBLIOTECA SMART
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Sistema de gestión bibliográfica y digital
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">

          <h2 className="text-xl font-semibold text-slate-800">
            Crear cuenta
          </h2>

          <p className="mb-6 mt-2 text-sm text-slate-500">
            Regístrate para acceder a nuestra biblioteca.
          </p>

          <RegistroForm />

          <div className="mt-6 flex items-start gap-3 rounded-md bg-slate-50 p-3">
            <ShieldCheck
              size={21}
              className="shrink-0 text-emerald-700"
            />

            <p className="text-xs leading-relaxed text-slate-500">
              Las cuentas nuevas tienen acceso como lector.
              Los permisos administrativos son gestionados
              por el responsable del sistema.
            </p>
          </div>

        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          © 2026 Biblioteca Smart. Todos los derechos reservados.
        </p>

      </div>

    </main>
  );
}