# Muyu: Crece Conmigo

**Emprendimiento tecnológico y educativo de Moyobamba, San Martín, Perú.**

Muyu es un videojuego educativo desarrollado para niñas y niños de 3 a 5 años de Moyobamba. Su propuesta combina aprendizaje, juego y cuidado de mascotas virtuales, con escenarios y personajes inspirados en la biodiversidad amazónica.

Los niños pueden explorar siete actividades interactivas, ganar frutas y acompañar el crecimiento de sus mascotas. La experiencia utiliza indicaciones visuales, narración en español y controles adaptados a la primera infancia.

**[Jugar Muyu](https://alexgzho.github.io/muyu/)**

### Modelo de emprendimiento

- **Muyu gratuito:** tres mascotas, siete actividades, álbum, recompensas y crecimiento individual.
- **Muyu Premium (próximamente):** nuevas mascotas amazónicas, más lecciones y aventuras educativas, y accesorios adicionales.
- **Precio mensual previsto:** S/ 9.90. La suscripción aún no está disponible; actualmente no se realizan cobros ni se restringen las actividades existentes. La propuesta se presenta exclusivamente en la zona de adultos. Incluye una pasarela local de demostración con selección de tarjeta o PayPal, resumen del plan y confirmación simulada. No solicita datos bancarios, no conecta con procesadores y no activa suscripciones reales.

### Tecnología

React, TypeScript, Vite, Phaser 3 (renderizado 2D), ilustraciones SVG originales, audio neuronal pregrabado con Kokoro y almacenamiento local. Aplicación web progresiva (PWA) con funcionamiento sin conexión.

---

## 1. Comandos de Ejecución Reales

En entorno Windows / PowerShell se recomienda el uso de `npm.cmd` o `npm`:

```bash
# Navegar al directorio de trabajo
cd C:\Proyectos\Muyu

# Instalar dependencias (solo si es necesario)
npm.cmd install

# Iniciar servidor de desarrollo en http://127.0.0.1:5174 (puerto exacto de pruebas):
npm.cmd run dev -- --host 127.0.0.1 --port 5174
# Nota: el comando base `npm.cmd run dev` sin flags levanta por defecto en http://localhost:5173

# Ejecutar la suite de pruebas unitarias automatizadas (requiere Node.js 22.6+ con soporte nativo de --experimental-strip-types):
npm.cmd test

# Validar calidad de código y linter (oxlint):
npm.cmd run lint

# Compilar tipos TypeScript y generar bundle de producción en dist/:
npm.cmd run build
```

---

## 2. Arquitectura del Proyecto

```text
C:\Proyectos\Muyu\
├── docs/
│   ├── agent-reports/       # Reportes por fase de auditoría técnica
│   └── THIRD_PARTY.md       # Licencias y componentes reutilizados
├── src/
│   ├── activities/          # Siete minijuegos educativos
│   ├── audio/               # Web Audio, locuciones neuronales y voz alternativa
│   ├── components/          # Ilustraciones SVG originales y modales
│   ├── game/                # Reglas puras, tipos y persistencia localStorage
│   ├── screens/             # Pantallas de bienvenida, bosque, actividades, álbum y tienda
│   └── styles/              # Variables CSS y tokens de diseño infantil
├── tests/
│   └── rules.test.ts        # Suite de pruebas unitarias deterministas
└── README.md
```

---

## 3. Características Clave

- **100% Gráficos Vectoriales SVG:** Sin emojis ni dependencias pesadas de assets externos.
- **Interacción Multicanal:** Soporte para arrastre táctil/puntero (`touch-action: none`) y toque alternativo en todos los flujos.
- **Economía e Idempotencia:** 3 rondas completadas entregan exactamente 1 alimento con ID de partida estable.
- **Persistencia Segura:** Reanuda la sesión en la ronda exacta y resiste esquemas corruptos sin provocar pantalla blanca.
- **Accesibilidad:** Diseñado para botones $\ge 64$px, reducción de movimiento (`prefers-reduced-motion`) y atajos de teclado (`Enter` / `Espacio`).
