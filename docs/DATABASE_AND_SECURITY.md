# Contrato de datos y verificación de seguridad

Documento derivado del cliente TypeScript; no representa el esquema SQL desplegado ni una auditoría completa.

## Dependencias de Supabase

| Recurso | Uso observado |
| --- | --- |
| libros | Catálogo, disponibilidad, gestión y ruta de portada |
| categorias | Clasificación y administración |
| prestamos | Fechas, estados y relación entre lector y libro |
| portadas-libros (Storage) | Carga y lectura mediante URL firmada |

Funciones RPC observadas: es_bibliotecario(), obtener_lectores(), registrar_prestamo(p_libro_id, p_usuario_id, p_fecha_limite), registrar_devolucion(p_prestamo_id).

## Verificaciones previas a publicación

- Confirmar que RLS impida que un lector consulte préstamos de otros usuarios. El filtrado de estadísticas en el navegador no constituye una barrera de autorización.
- Confirmar que solo roles autorizados puedan crear, editar o eliminar libros y categorías, consultar datos de lectores y registrar préstamos o devoluciones.
- Revisar permisos de ejecución y autorización interna de las funciones RPC, así como concurrencia y consistencia del inventario.
- Verificar políticas de Storage, tamaño y tipo de archivo en el servidor; no depender únicamente de validaciones de interfaz.
- Comprobar acceso a rutas y operaciones sin sesión, con lector y con bibliotecario, usando únicamente cuentas y datos de prueba.
- Exportar un esquema y migraciones revisados, sin datos reales ni secretos, para una instalación reproducible.
- Documentar resultados de lint, build y pruebas de acceso antes de anunciar estabilidad.

## Resultado preliminar

El cliente usa variables de entorno para la URL y clave publicable de Supabase. Una búsqueda limitada de patrones de secretos en archivos principales no encontró coincidencias. Esto no prueba la ausencia de secretos en otros archivos o en el historial. No se han verificado políticas RLS, funciones SQL desplegadas, configuración de Storage, datos de producción, dependencias instaladas ni funcionamiento de la aplicación.

No publicar hasta resolver estos puntos y aprobar la licencia correspondiente.
