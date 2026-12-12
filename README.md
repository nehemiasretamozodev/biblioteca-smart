# Biblioteca Smart

Biblioteca Smart es una aplicación web de gestión bibliotecaria en desarrollo. Su objetivo es facilitar la organización de catálogos, libros, categorías y préstamos mediante una interfaz web modular.

## Funcionalidades presentes en el código

- Autenticación con Supabase Auth y roles de bibliotecario y lector.
- Catálogo, gestión de libros y categorías.
- Registro de préstamos y devoluciones mediante funciones de base de datos.
- Panel de control, estadísticas y gráficos.
- Perfil, configuración y seguridad de cuenta.

## Tecnología

Next.js, React, TypeScript, Tailwind CSS, Supabase y Recharts.

## Desarrollo local

Requisitos: Node.js compatible con la versión de Next.js declarada en `package.json`, npm y un proyecto de Supabase de desarrollo.

1. Clona el repositorio si tienes acceso e instala las dependencias con `npm ci`.
2. Copia el archivo [`.env.example`](.env.example) como `.env.local` y completa estas variables con los valores de tu propio proyecto de desarrollo:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

3. Configura Supabase Auth, las tablas, las funciones RPC y las políticas de acceso necesarias. La guía reproducible de esquema y migraciones está pendiente; no uses datos ni credenciales de producción.
4. Ejecuta `npm run dev` y abre `http://localhost:3000`.

Comandos adicionales: `npm run lint`, `npm run build`, `npm start`.

## Arquitectura

- `src/app/`: rutas y pantallas.
- `src/components/`: componentes de interfaz.
- `src/contexts/` y `src/hooks/`: sesión y lógica reutilizable.
- `src/services/`: acceso a datos y operaciones.
- `src/types/`: tipos de TypeScript.
- `src/lib/supabase.ts`: configuración del cliente Supabase.

## Estado y próximos pasos

Proyecto en desarrollo. Antes de una publicación abierta se requiere documentar el esquema de datos, verificar las políticas de autorización en Supabase, revisar el historial por secretos y datos personales, ejecutar pruebas y confirmar los derechos y la licencia del código. No se afirma adopción externa ni compatibilidad de producción sin evidencia.

## Licencia y contribuciones

La licencia de código abierto está pendiente de aprobación por los titulares de derechos. Hasta que se publique una licencia válida, no se concede permiso general de reutilización o redistribución. Las contribuciones externas se definirán cuando el proyecto esté preparado para su publicación.

## Documentación complementaria

- [Lista de preparación para publicación](docs/OPEN_SOURCE_READINESS.md).
- [Contrato de datos y seguridad](docs/DATABASE_AND_SECURITY.md).
- [Plan de pruebas y contribuciones](docs/TESTING_AND_CONTRIBUTING.md).
- [Revisión preliminar del historial](docs/HISTORY_REVIEW.md).

