import PasswordForm from "@/components/seguridad/PasswordForm";

export default function SeguridadPage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-[30px] font-normal tracking-tight">
          Seguridad
        </h1>

        <p className="mt-2 text-xs text-slate-500">
          Inicio / Mi cuenta / Seguridad
        </p>
      </div>

      <PasswordForm />
    </>
  );
}