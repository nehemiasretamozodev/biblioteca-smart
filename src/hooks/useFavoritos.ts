"use client";

import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/hooks/useAuth";

import {
  obtenerIdsFavoritos,
  agregarFavorito,
  eliminarFavorito,
  mensajeErrorFavorito,
} from "@/services/favoritos.service";

interface EstadoFavoritos {
  clave: string;
  ids: string[];
  error: string;
}

export function useFavoritos() {
  const { usuario } = useAuth();

  const usuarioId = usuario?.id;

  const [revision, setRevision] = useState(0);

  const clave = `${usuarioId ?? ""}-${revision}`;

  const [resultado, setResultado] =
    useState<EstadoFavoritos | null>(null);

  const [operacion, setOperacion] = useState<{
    usuarioId: string;
    libroId: string;
  } | null>(null);

  const bloqueo = useRef(false);

  const idsFavoritos =
    resultado?.clave === clave
      ? resultado.ids
      : [];

  const error =
    resultado?.clave === clave
      ? resultado.error
      : "";

  const cargando =
    Boolean(usuarioId) &&
    resultado?.clave !== clave;

  const ocupadoId =
    operacion?.usuarioId === usuarioId
      ? operacion?.libroId ?? null
      : null;

  // ==========================================
  // CARGAR FAVORITOS
  // ==========================================

  useEffect(() => {
    if (!usuarioId) {
      return;
    }

    let activo = true;

    obtenerIdsFavoritos(usuarioId)
      .then((ids) => {
        if (activo) {
          setResultado({
            clave,
            ids,
            error: "",
          });
        }
      })
      .catch((error: unknown) => {
        if (activo) {
          setResultado({
            clave,
            ids: [],
            error: mensajeErrorFavorito(error),
          });
        }
      });

    return () => {
      activo = false;
    };
  }, [usuarioId, clave]);

  // ==========================================
  // COMPROBAR FAVORITO
  // ==========================================

  function esFavorito(libroId: string): boolean {
    return idsFavoritos.includes(libroId);
  }

  // ==========================================
  // AGREGAR O QUITAR FAVORITO
  // ==========================================

  async function alternarFavorito(
    libroId: string
  ): Promise<void> {
    if (
      !usuarioId ||
      cargando ||
      error ||
      bloqueo.current
    ) {
      return;
    }

    bloqueo.current = true;

    setOperacion({
      usuarioId,
      libroId,
    });

    try {
      const existe = esFavorito(libroId);

      if (existe) {
        await eliminarFavorito(
          usuarioId,
          libroId
        );
      } else {
        await agregarFavorito(
          usuarioId,
          libroId
        );
      }

      setResultado((actual) => {
        if (!actual || actual.clave !== clave) {
          return actual;
        }

        return {
          ...actual,
          ids: existe
            ? actual.ids.filter(
                (id) => id !== libroId
              )
            : Array.from(
                new Set([...actual.ids, libroId])
              ),
          error: "",
        };
      });
    } catch (error: unknown) {
      setResultado((actual) => {
        if (!actual || actual.clave !== clave) {
          return actual;
        }

        return {
          ...actual,
          error: mensajeErrorFavorito(error),
        };
      });
    } finally {
      bloqueo.current = false;
      setOperacion(null);
    }
  }

  // ==========================================
  // ACTUALIZAR FAVORITOS
  // ==========================================

  function actualizarFavoritos() {
    if (!bloqueo.current) {
      setRevision((actual) => actual + 1);
    }
  }

  return {
    idsFavoritos,
    totalFavoritos: idsFavoritos.length,
    cargando,
    error,
    ocupadoId,
    esFavorito,
    alternarFavorito,
    actualizarFavoritos,
  };
}