"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  BookOpen,
  LayoutDashboard,
  UserRound,
  ChevronsLeft,
  ChevronsRight,
  ChevronRight,
  ChevronDown,
  LogOut,
  X,
  FolderOpen,
  ArrowLeftRight,
  Images,
  BarChart3,
  Settings,
  ShieldCheck,
  Library,
  Heart,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onToggle,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  const { usuario, cerrarSesion } = useAuth();

  const esAdmin = usuario?.rol === "Bibliotecario";

  const [gruposCerrados, setGruposCerrados] =
    useState<string[]>([]);

  // ==========================================
  // CONFIGURACIÓN DEL MENÚ
  // ==========================================

  const menu = [
    {
      titulo: "PRINCIPAL",
      items: [
        {
          nombre: "Dashboard",
          href: "/dashboard",
          icono: LayoutDashboard,
        },
      ],
    },
    {
      titulo: "BIBLIOTECA",
      items: [
        {
          nombre: esAdmin
            ? "Gestión de libros"
            : "Lista de libros",
          href: "/libros",
          icono: BookOpen,
        },
        {
          nombre: "Catálogo visual",
          href: "/catalogo",
          icono: Images,
        },
        {
          nombre: "Biblioteca digital",
          href: "/biblioteca-digital",
          icono: Library,
        },
        {
          nombre: "Mis favoritos",
          href: "/favoritos",
          icono: Heart,
        },
        {
          nombre: "Categorías",
          href: "/categorias",
          icono: FolderOpen,
        },
      ],
    },
    {
      titulo: "OPERACIONES",
      items: [
        {
          nombre: esAdmin
            ? "Préstamos y devoluciones"
            : "Mis préstamos",
          href: "/prestamos",
          icono: ArrowLeftRight,
        },
      ],
    },
    {
      titulo: "REPORTES",
      items: [
        {
          nombre: "Estadísticas",
          href: "/estadisticas",
          icono: BarChart3,
        },
      ],
    },
    {
      titulo: "CONFIGURACIÓN",
      items: [
        {
          nombre: "Configuración general",
          href: "/configuracion",
          icono: Settings,
        },
      ],
    },
    {
      titulo: "MI CUENTA",
      items: [
        {
          nombre: "Mi perfil",
          href: "/perfil",
          icono: UserRound,
        },
        {
          nombre: "Seguridad",
          href: "/seguridad",
          icono: ShieldCheck,
        },
      ],
    },
  ];

  // ==========================================
  // EXPANDIR Y CONTRAER GRUPOS
  // ==========================================

  function toggleGrupo(titulo: string) {
    setGruposCerrados((actual) =>
      actual.includes(titulo)
        ? actual.filter((item) => item !== titulo)
        : [...actual, titulo]
    );
  }

  // ==========================================
  // CERRAR SESIÓN
  // ==========================================

  async function salir() {
    try {
      await cerrarSesion();
    } catch {
      window.alert("No se pudo cerrar la sesión.");
    }
  }

  return (
    <>
      {/* FONDO MÓVIL */}

      {mobileOpen && (
        <button
          aria-label="Cerrar menú"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* MENÚ LATERAL */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[220px]
        flex-col bg-[#064E3B] text-white transition-all
        ${collapsed ? "lg:w-[65px]" : "lg:w-[220px]"}
        ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }
        lg:translate-x-0`}
      >

        {/* LOGOTIPO */}

        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-4">

          <BookOpen
            size={27}
            className="shrink-0 text-emerald-200"
          />

          <div className={collapsed ? "lg:hidden" : ""}>

            <p className="text-sm font-semibold">
              Biblioteca Smart
            </p>

            <p className="text-[10px] text-emerald-200">
              Gestión bibliográfica
            </p>

          </div>

          <button
            onClick={onClose}
            aria-label="Cerrar menú"
            className="ml-auto lg:hidden"
          >
            <X size={18} />
          </button>

        </div>

        {/* CONTRAER SIDEBAR */}

        <button
          onClick={onToggle}
          aria-label={
            collapsed ? "Expandir menú" : "Contraer menú"
          }
          className="hidden shrink-0 justify-end px-5 py-4 text-emerald-200 lg:flex"
        >
          {collapsed ? (
            <ChevronsRight size={17} />
          ) : (
            <ChevronsLeft size={17} />
          )}
        </button>

        {/* NAVEGACIÓN */}

        <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">

          {menu.map((grupo) => {
            const cerrado = gruposCerrados.includes(
              grupo.titulo
            );

            return (
              <div key={grupo.titulo} className="mb-4">

                {/* TÍTULO DESPLEGABLE */}

                <button
                  onClick={() => toggleGrupo(grupo.titulo)}
                  aria-expanded={!cerrado}
                  className={`mb-2 flex w-full items-center justify-between px-3 py-1 text-left text-[10px] font-semibold tracking-widest text-emerald-300 hover:text-white ${
                    collapsed ? "lg:hidden" : ""
                  }`}
                >
                  {grupo.titulo}

                  {cerrado ? (
                    <ChevronRight size={13} />
                  ) : (
                    <ChevronDown size={13} />
                  )}
                </button>

                {/* OPCIONES DEL GRUPO */}

                <div
                  className={
                    cerrado
                      ? collapsed
                        ? "hidden lg:block"
                        : "hidden"
                      : ""
                  }
                >
                  {grupo.items.map((item) => {
                    const Icono = item.icono;

                    const activo =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={item.nombre}
                        aria-label={item.nombre}
                        aria-current={
                          activo ? "page" : undefined
                        }
                        onClick={onClose}
                        className={`flex cursor-pointer items-center gap-3 rounded px-3 py-2.5 text-[13px] transition hover:bg-white/10 ${
                          activo ? "bg-white/15" : ""
                        }`}
                      >

                        <Icono
                          size={17}
                          className="shrink-0 text-emerald-300"
                        />

                        <span
                          className={`flex-1 ${
                            collapsed ? "lg:hidden" : ""
                          }`}
                        >
                          {item.nombre}
                        </span>

                      </Link>
                    );
                  })}
                </div>

              </div>
            );
          })}

        </nav>

        {/* INFORMACIÓN DE CUENTA */}

        <div className="shrink-0 border-t border-white/10 p-3">

          <div
            className={`mb-3 px-3 text-xs text-emerald-200 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            Rol: {usuario?.rol}
          </div>

          <button
            onClick={salir}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="flex w-full cursor-pointer items-center gap-3 rounded px-3 py-3 text-[13px] hover:bg-white/10"
          >

            <LogOut
              size={17}
              className="shrink-0"
            />

            <span className={collapsed ? "lg:hidden" : ""}>
              Cerrar sesión
            </span>

          </button>

        </div>

      </aside>
    </>
  );
}