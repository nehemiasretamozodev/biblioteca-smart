"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";

import {
  obtenerEstadisticas,
} from "@/services/estadisticas.service";

import type {
  Estadisticas,
} from "@/utils/estadisticas";

interface Resultado {
  clave: string;
  datos: Estadisticas | null;
  error: string;
}

export function useEstadisticas() {
  const { usuario } = useAuth();

  const usuarioId = usuario?.id;
  const esAdmin = usuario?.rol === "Bibliotecario";

  const [revision, setRevision] = useState(0);

  const [resultado, setResultado] =
    useState<Resultado | null>(null);

  const clave = `${usuarioId}-${esAdmin}-${revision}`;

  useEffect(() => {
    if (!usuarioId) return;

    let activo = true;

    obtenerEstadisticas(usuarioId, esAdmin)
      .then((datos) => {
        if (!activo) return;

        setResultado({
          clave,
          datos,
          error: "",
        });
      })
      .catch(() => {
        if (!activo) return;

        setResultado({
          clave,
          datos: null,
          error: "No se pudieron cargar las estadísticas.",
        });
      });

    return () => {
      activo = false;
    };
  }, [usuarioId, esAdmin, clave]);

  const vigente = resultado?.clave === clave;

  return {
    datos: vigente ? resultado.datos : null,
    error: vigente ? resultado.error : "",
    loading: !vigente,
    actualizar: () => setRevision((valor) => valor + 1),
  };
}