# Biblioteca Smart v2.0 — Documentación técnica

## 1. Información general

**Proyecto:** Biblioteca Smart  
**Versión:** 2.0  
**Módulo:** Biblioteca Digital  
**Tipo:** Aplicación web Full Stack  
**Contexto:** Simulación académica de Hackathon — Track Avanzado

## 2. Objetivo

Ampliar el sistema de gestión bibliotecaria mediante el registro autónomo de lectores, recuperación de contraseñas y acceso a recursos bibliográficos digitales en formato PDF.

## 3. Arquitectura tecnológica

| Capa | Tecnología |
|---|---|
| Frontend | Next.js y React |
| Lenguaje | TypeScript |
| Diseño | Tailwind CSS |
| Iconografía | Lucide React |
| Backend | Supabase |
| Base de datos | PostgreSQL |
| Autenticación | Supabase Auth |
| Almacenamiento | Supabase Storage |
| Control de versiones | Git y GitHub |
| Despliegue | Vercel |

## 4. Arquitectura modular

- `src/app/registro/page.tsx`
- `src/app/recuperar-contrasena/page.tsx`
- `src/app/restablecer-contrasena/page.tsx`
- `src/app/(panel)/biblioteca-digital/page.tsx`
- `src/components/auth/RegistroForm.tsx`
- `src/components/biblioteca-digital/LibroDigitalForm.tsx`
- `src/components/biblioteca-digital/LibroDigitalCard.tsx`
- `src/components/biblioteca-digital/VisorPDF.tsx`
- `src/services/auth.service.ts`
- `src/services/biblioteca-digital.service.ts`
- `src/types/libro-digital.ts`

## 5. Modelo de datos

### Tabla: libros_digitales

| Campo | Tipo | Descripción |
|---|---|---|
| id | UUID | Identificador principal |
| titulo | TEXT | Título del libro |
| autor | TEXT | Autor del documento |
| categoria_id | UUID | Referencia a categorías |
| descripcion | TEXT | Descripción opcional |
| archivo_path | TEXT | Ruta interna del PDF |
| tamano_bytes | BIGINT | Tamaño del archivo |
| licencia | TEXT | Derechos de distribución |
| publicado | BOOLEAN | Estado de publicación |
| created_at | TIMESTAMPTZ | Fecha de registro |
| updated_at | TIMESTAMPTZ | Última actualización |

### Relaciones

- Una categoría puede contener múltiples libros digitales.
- Cada libro digital pertenece a una categoría.
- Los libros digitales son independientes del inventario físico y sus préstamos.

## 6. Almacenamiento de documentos

| Propiedad | Configuración prevista |
|---|---|
| Bucket | libros-pdf |
| Visibilidad | Privada |
| Formato | application/pdf |
| Tamaño máximo | 10 MiB |
| Acceso | Autenticado y autorizado |
| Vigencia del enlace firmado | 900 segundos |

Los archivos utilizan la estructura:

`identificador-uuid/libro.pdf`

La aplicación solicita enlaces firmados para permitir la lectura temporal de los documentos.

## 7. Roles y permisos

| Operación | Bibliotecario | Lector |
|---|---|---|
| Consultar publicados | Sí | Sí |
| Consultar borradores | Sí | No |
| Registrar PDF | Sí | No |
| Editar información | Sí | No |
| Publicar | Sí | No |
| Despublicar | Sí | No |
| Eliminar | Sí | No |
| Leer PDF publicados | Sí | Sí |

La autorización se fundamenta en la función `es_bibliotecario()` y las políticas Row Level Security.

## 8. Políticas de seguridad

### Base de datos

- `digitales_consultar`
- `digitales_insertar`
- `digitales_actualizar`
- `digitales_eliminar`

### Storage

- `pdf_consultar`
- `pdf_insertar`
- `pdf_actualizar`
- `pdf_eliminar`

Las políticas deben impedir que los lectores modifiquen registros o archivos y limitar su acceso a documentos publicados.

## 9. Flujo de publicación

1. El bibliotecario inicia sesión.
2. Registra la información bibliográfica.
3. Selecciona un documento PDF autorizado.
4. La aplicación valida el archivo.
5. El documento se almacena en el bucket privado.
6. Se registra el libro como borrador.
7. El bibliotecario revisa el contenido.
8. El bibliotecario publica el libro.
9. Los lectores pueden consultar y leer el documento.

## 10. Autenticación

La versión 2.0 incorpora:

- Registro autónomo de lectores.
- Confirmación de correo electrónico.
- Recuperación de contraseña.
- Restablecimiento de contraseña.
- Plantillas de correo personalizadas.

Los usuarios registrados no adquieren automáticamente permisos administrativos.

## 11. Seguridad y privacidad

- No almacenar contraseñas en el código fuente.
- No publicar archivos de configuración con secretos.
- Utilizar claves publicables en el cliente.
- Mantener privados los documentos almacenados.
- Aplicar autorización en la base de datos.
- Utilizar exclusivamente documentos con derechos de distribución.
- Evitar compartir enlaces firmados y tokens de autenticación.

## 12. Plan de pruebas

| ID | Prueba | Estado |
|---|---|---|
| CP-01 | Registro de lectores | Reportado funcional |
| CP-02 | Confirmación de correo | Reportado funcional |
| CP-03 | Recuperación de contraseña | Reportado funcional |
| CP-04 | Registro de PDF | Reportado funcional |
| CP-05 | Lectura de PDF | Por verificar |
| CP-06 | Publicación de documentos | Por verificar |
| CP-07 | Despublicación de documentos | Por verificar |
| CP-08 | Restricción de borradores | Por verificar |
| CP-09 | Restricción de escritura del lector mediante API | Pendiente |
| CP-10 | Acceso sin autenticación | Pendiente |
| CP-11 | Rechazo de archivos inválidos | Pendiente |
| CP-12 | Eliminación de documentos | Por verificar |
| CP-13 | Validación TypeScript | Por confirmar |
| CP-14 | Validación ESLint | Por confirmar |
| CP-15 | Compilación de producción | Por confirmar |

## 13. Limitaciones técnicas

- El visor PDF depende de la compatibilidad del navegador.
- No se implementa protección DRM.
- Los enlaces firmados emitidos pueden seguir funcionando hasta su vencimiento.
- Las operaciones de Storage y PostgreSQL no son completamente atómicas.
- La licencia declarada requiere revisión humana.
- La validación de formato no equivale a un análisis antimalware.
- No se implementa reemplazo de archivos PDF existentes.
- El SMTP personal es una configuración de pruebas y debe sustituirse antes de una apertura pública.
- La auditoría integral de seguridad está pendiente.

## 14. Mejoras futuras

- Favoritos y marcadores de lectura.
- Historial de lectura.
- Portadas personalizadas.
- Estadísticas de consulta digital.
- Búsqueda avanzada.
- Registro de auditoría administrativa.
- Visor avanzado mediante PDF.js.
- Cargas reanudables.
- Automatización de pruebas.

## 15. Conclusión

Biblioteca Smart v2.0 amplía el sistema bibliotecario tradicional mediante una biblioteca digital integrada, autenticación autónoma y controles de acceso diferenciados.

El proyecto constituye un prototipo académico de gestión bibliotecaria digital cuya publicación definitiva requiere completar las pruebas funcionales y de seguridad.