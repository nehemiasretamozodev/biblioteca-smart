-- Borrador basado en metadatos verificados el 2026-12-12.
-- Solo para una instancia de desarrollo vacía. NO ejecutar en producción.
-- No incluye datos, credenciales, RPC, Storage ni políticas de acceso.
-- Acceso cerrado hasta completar la configuración y las pruebas.
BEGIN;
CREATE TABLE public.bibliotecarios (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.categorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL UNIQUE,
  descripcion text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.libros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  autor text NOT NULL,
  isbn text UNIQUE,
  categoria_id uuid NOT NULL REFERENCES public.categorias(id),
  cantidad integer NOT NULL DEFAULT 1 CHECK (cantidad >= 0),
  descripcion text,
  portada_url text,
  estado text NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible','no_disponible')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.prestamos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  libro_id uuid NOT NULL REFERENCES public.libros(id) ON DELETE RESTRICT,
  usuario_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  fecha_prestamo date NOT NULL DEFAULT CURRENT_DATE,
  fecha_limite date NOT NULL,
  fecha_devolucion date,
  estado text NOT NULL DEFAULT 'prestado' CHECK (estado IN ('prestado','devuelto','vencido')),
  observaciones text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (fecha_limite >= fecha_prestamo),
  CHECK (fecha_devolucion IS NULL OR fecha_devolucion >= fecha_prestamo),
  CHECK ((estado = 'devuelto' AND fecha_devolucion IS NOT NULL) OR (estado <> 'devuelto' AND fecha_devolucion IS NULL))
);
ALTER TABLE public.bibliotecarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.libros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prestamos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.bibliotecarios, public.categorias, public.libros, public.prestamos FROM PUBLIC, anon, authenticated;
COMMIT;
-- Pendientes: RPC, políticas RLS, grants mínimos, índices adicionales,
-- Storage, Auth y pruebas de integración. No es una instalación completa.
