# Guía de pruebas y contribuciones (borrador)

Esta guía prepara el proyecto para futuras contribuciones. La licencia MIT ha sido autorizada para el código propio y está incluida en la rama de preparación. La apertura del repositorio sigue pendiente.

## Preparar un entorno de prueba

Sigue las instrucciones del README. Usa una instancia de Supabase separada de producción, cuentas de prueba y datos ficticios. No compartas credenciales ni registros reales.

## Comprobaciones antes de integrar cambios

| Área | Prueba esperada |
| --- | --- |
| Compilación | npm ci, npm run lint y npm run build terminan correctamente |
| Sesión | Las rutas privadas requieren autenticación; cerrar sesión bloquea el acceso |
| Roles | El lector no puede modificar libros ni categorías ni consultar préstamos ajenos |
| Catálogo | Los libros y categorías se muestran correctamente y respetan los permisos |
| Préstamos | Registrar y devolver un préstamo mantiene coherentes estados y disponibilidad |
| Portadas | Las reglas de Storage impiden cargas no autorizadas y rechazan archivos inválidos |
| Estadísticas | Los datos visibles respetan el alcance permitido por las políticas de base de datos |
| Privacidad | No aparecen datos personales ni secretos en registros, capturas o errores |

Estas pruebas son propuestas: no se han ejecutado ni se presentan como aprobadas.

## Flujo de contribución propuesto

Una vez autorizada la publicación y aprobada la licencia: describir el cambio, trabajar en una rama independiente, realizar pruebas con datos ficticios y abrir un pull request con evidencia de las comprobaciones. Los cambios relacionados con autorización, datos o dependencias requieren revisión específica.

No incluyas credenciales, datos personales ni detalles de vulnerabilidades explotables en incidencias públicas. El canal privado para vulnerabilidades debe definirse antes de abrir el repositorio.

## Evidencia de mantenimiento

Conservar el historial real de cambios, registrar problemas reproducibles y documentar las versiones efectivamente publicadas. Registrar adopción externa únicamente cuando pueda comprobarse.
