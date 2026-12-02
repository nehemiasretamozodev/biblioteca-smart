"use client";

import {
  createContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export interface Usuario {
  id: string;
  email: string;
  rol: "Bibliotecario" | "Lector";
}

interface AuthContextType {
  usuario: Usuario | null;
  loading: boolean;
  error: string;
  cerrarSesion: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const [usuario, setUsuario] =
    useState<Usuario | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    let version = 0;

    async function verificarSesion() {
      const actual = ++version;

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!activo || actual !== version) return;

        if (authError || !user) {
          setUsuario(null);
          router.replace("/login");
          return;
        }

        const {
          data: permiso,
          error: roleError,
        } = await supabase.rpc("es_bibliotecario");

        if (!activo || actual !== version) return;

        if (roleError) {
          throw new Error(
            "No se pudieron verificar los permisos."
          );
        }

        setError("");

        setUsuario({
          id: user.id,
          email: user.email || "",
          rol:
            permiso === true
              ? "Bibliotecario"
              : "Lector",
        });
      } catch {
        if (activo && actual === version) {
          setUsuario(null);
          setError("Error al verificar la sesión.");
        }
      } finally {
        if (activo && actual === version) {
          setLoading(false);
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        version++;
        setUsuario(null);
        setLoading(false);
        router.replace("/login");
      }

      if (event === "SIGNED_IN") {
        setTimeout(() => {
          if (activo) void verificarSesion();
        }, 0);
      }
    });

    void verificarSesion();

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function cerrarSesion() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error("No se pudo cerrar la sesión.");
    }

    setUsuario(null);
    router.replace("/login");
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        loading,
        error,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}