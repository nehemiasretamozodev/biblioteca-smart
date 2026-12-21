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

3. Crea una instancia de Supabase de desarrollo vacía. Como administrador, revisa y ejecuta primero [`schema-draft.sql`](docs/schema-draft.sql) y después [`access-draft.sql`](docs/access-draft.sql). Son borradores sin pruebas de ejecución: no los ejecutes en producción. Configura Auth, crea cuentas ficticias y asigna el rol de bibliotecario solo a la cuenta de prueba correspondiente mediante la tabla `bibliotecarios`. Verifica las políticas de acceso, permisos de API y Storage antes de utilizar la aplicación.
4. Ejecuta `npm run dev` y abre `http://localhost:3000`.

Comandos de verificación: `npm run lint`, `npm run build`, `npm start`. Ejecuta además las pruebas descritas en [la guía de pruebas](docs/TESTING_AND_CONTRIBUTING.md). El resultado todavía no está verificado.

## Arquitectura

- `src/app/`: rutas y pantallas.
- `src/components/`: componentes de interfaz.
- `src/contexts/` y `src/hooks/`: sesión y lógica reutilizable.
- `src/services/`: acceso a datos y operaciones.
- `src/types/`: tipos de TypeScript.
- `src/lib/supabase.ts`: configuración del cliente Supabase.

## Estado y próximos pasos

Proyecto en desarrollo. Antes de una publicación abierta se requiere probar la instalación independiente, confirmar las políticas de autorización mediante pruebas de roles, terminar la revisión de secretos y datos personales, y revisar las licencias de terceros. No se afirma adopción externa ni compatibilidad de producción sin evidencia.

## Licencia y contribuciones

El propietario ha autorizado la licencia [MIT](LICENSE) para el código propio del proyecto. Los componentes de terceros conservan sus respectivas licencias. La publicación y el flujo de contribuciones externas siguen pendientes de las verificaciones de seguridad y privacidad.

## Documentación complementaria

- [Lista de preparación para publicación](docs/OPEN_SOURCE_READINESS.md).
- [Contrato de datos y seguridad](docs/DATABASE_AND_SECURITY.md).
- [Plan de pruebas y contribuciones](docs/TESTING_AND_CONTRIBUTING.md).
- [Revisión preliminar del historial](docs/HISTORY_REVIEW.md).
- [Esquema SQL de desarrollo (borrador)](docs/schema-draft.sql).
- [Funciones y permisos SQL de desarrollo (borrador)](docs/access-draft.sql).

## Biblioteca Smart v2.0 — Biblioteca Digital

La versión 2.0 amplía el sistema de gestión bibliotecaria mediante servicios de autenticación autónoma y acceso a recursos bibliográficos digitales.

### Nuevas funcionalidades

- Registro autónomo de lectores.
- Confirmación de cuentas mediante correo electrónico.
- Recuperación y restablecimiento de contraseña.
- Plantillas de correo personalizadas.
- Registro de libros digitales en formato PDF.
- Gestión de publicaciones y borradores.
- Visor de documentos integrado.
- Búsqueda y filtrado por categoría.
- Indicadores del catálogo digital.
- Diseño adaptable a dispositivos móviles.

### Nuevas rutas

| Ruta | Funcionalidad |
|---|---|
| `/registro` | Registro de lectores |
| `/recuperar-contrasena` | Solicitud de recuperación |
| `/restablecer-contrasena` | Restablecimiento de contraseña |
| `/biblioteca-digital` | Gestión y lectura de libros digitales |

### Seguridad

- Autenticación mediante Supabase Auth.
- Autorización mediante roles y políticas RLS.
- Almacenamiento privado de documentos PDF.
- Enlaces temporales de lectura con vigencia de 15 minutos.
- Tamaño máximo de 10 MB por documento.
- Publicación reservada a bibliotecarios.
- Acceso de lectores limitado a documentos publicados.
- Confirmación de derechos de distribución digital.

### Limitaciones

- El visor depende de la compatibilidad del navegador.
- Los enlaces temporales no constituyen protección DRM.
- La licencia declarada requiere verificación humana.
- La auditoría integral de seguridad permanece pendiente.

### Tecnologías

Next.js, React, TypeScript, Tailwind CSS, PostgreSQL, Supabase Auth, Supabase Storage, Lucide React, Recharts, GitHub y Vercel.