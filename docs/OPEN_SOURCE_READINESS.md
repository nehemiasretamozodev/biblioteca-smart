# Lista de preparación para publicación abierta

Esta lista es una propuesta de trabajo, no una certificación de seguridad ni de elegibilidad para ningún programa.

## Derechos y privacidad
- [x] Registrar la confirmación del propietario sobre sus derechos de publicación (declaración del propietario, no verificación jurídica independiente).
- [x] Incorporar la licencia MIT autorizada en la rama de preparación.
- [ ] Revisar licencias y atribuciones de dependencias y recursos de terceros.
- [ ] Revisar todos los archivos, ramas e historial de Git en busca de secretos, credenciales y datos personales.
- [ ] Excluir datos reales de lectores, estudiantes, préstamos, correos y respaldos; usar datos sintéticos.
- [ ] Rotar cualquier secreto que haya quedado expuesto; ignorar archivos locales no elimina el historial.

## Instalación reproducible y seguridad
- [ ] Documentar el esquema, las migraciones, las funciones RPC y las políticas de Row Level Security (RLS) de Supabase.
- [ ] Verificar RLS y permisos de bibliotecario y lector con cuentas de prueba; los controles de interfaz no sustituyen los permisos de base de datos.
- [ ] Verificar que las claves de servicio o privilegios elevados no se expongan al cliente.
- [ ] Ejecutar lint, build, pruebas funcionales y revisión de dependencias en un entorno de desarrollo aislado.
- [ ] Documentar un canal de reporte privado de vulnerabilidades sin publicar información sensible.

## Comunidad
- [ ] Documentar instalación, contribuciones y objetivos del proyecto.
- [ ] Confirmar que se puede usar el software sin acceder al entorno de producción.
- [ ] Publicar solo después de las revisiones anteriores y autorización del propietario.
- [ ] Registrar actividad y evidencia real de uso o contribuciones externas; no inventar métricas.

La revisión preliminar del código confirmó que el cliente Supabase usa variables de entorno y que .gitignore excluye .env*. No se verificaron todos los archivos históricos, las políticas de base de datos desplegadas ni la ejecución de la aplicación.
