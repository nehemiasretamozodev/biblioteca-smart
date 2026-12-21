"use client";

import { Heart, LoaderCircle } from "lucide-react";

interface FavoritoButtonProps {
  favorito: boolean;
  cargando?: boolean;
  disabled?: boolean;
  mostrarTexto?: boolean;
  onClick: () => void | Promise<void>;
}

export default function FavoritoButton({
  favorito,
  cargando = false,
  disabled = false,
  mostrarTexto = false,
  onClick,
}: FavoritoButtonProps) {
  const etiqueta = favorito
    ? "Quitar de favoritos"
    : "Agregar a favoritos";

  return (
    <button
      type="button"
      title={etiqueta}
      aria-label={etiqueta}
      aria-pressed={favorito}
      disabled={cargando || disabled}
      onClick={() => void onClick()}
      className={`
        inline-flex shrink-0 items-center
        justify-center gap-2 rounded-md
        border px-3 py-2 text-xs font-medium
        transition-all duration-200
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${
          favorito
            ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
            : "border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        }
      `}
    >
      {cargando ? (
        <LoaderCircle
          size={17}
          className="animate-spin"
        />
      ) : (
        <Heart
          size={17}
          strokeWidth={1.8}
          fill={favorito ? "currentColor" : "none"}
        />
      )}

      {mostrarTexto && (
        <span>
          {cargando
            ? "Guardando..."
            : favorito
              ? "En favoritos"
              : "Favorito"}
        </span>
      )}
    </button>
  );
}