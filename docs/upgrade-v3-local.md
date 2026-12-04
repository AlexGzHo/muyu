# Muyu V3 — almacenamiento local
- Conserva React, TypeScript, Vite, las tres mascotas, 7 actividades, 3 dificultades, 4 etapas, tienda y economía histórica.
- Añade seis misiones permanentes por mascota, premios en frutas reclamables una sola vez, recomendación de siguiente actividad y respaldo JSON.
- Mantiene la clave `muyu_game_save_v2` y la migración V1; no incorpora Supabase, cuentas, sincronización ni dependencias.
- Los respaldos importados pasan por validación y normalización antes de sustituir el estado; se exige confirmación.
- La tienda conserva su pantalla al cambiar de mascota y limpia el probador.
- El estado del navegador puede perderse si se borran los datos o cambia el origen web; usar la exportación para trasladarlo.
- Validar antes de publicar: `npm ci`, `npm test`, `npm run lint`, `npm run build`; probar cambio de mascota, premios, recarga, restauración y reinicio.

## Revisión de ingeniería
- Carga diferida de minijuegos y protección de callbacks de partidas antiguas.
- Ajustes con foco de teclado, cierre con Escape, desplazamiento en móvil; conteo por teclado y respeto de movimiento reducido.
- Manifest y service worker generado al compilar, con caché versionada de los recursos del juego. El progreso permanece en localStorage. El primer acceso y la preparación offline requieren conexión. La voz del sistema depende del dispositivo.
- CI incluye pruebas en Chromium a 360 px: recorrido de siete actividades, finalización de conteo, recompensa única, tienda, cambio de mascota, descarga, recarga y acceso offline.

## GitHub Pages
La aplicación admite rutas bajo /muyu/ mediante MUYU_BASE. El workflow Publish Muyu to GitHub Pages compila y ejecuta pruebas antes del despliegue. Activar Settings > Pages > Source > GitHub Actions y ejecutar el workflow manualmente si hace falta. El progreso es local al origen del navegador; trasladarlo con un respaldo JSON si se cambia de dominio.
