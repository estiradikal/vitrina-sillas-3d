# Sprint 4 · Compartir configuración y rendimiento

## Criterio de aceptación

```gherkin
# language: es
Característica: Compartir la configuración de una silla

  Escenario: Compartir configuración
    Dado que he personalizado la silla
    Cuando hago clic en "Compartir"
    Entonces se copia un enlace al portapapeles
    Y al abrir el enlace en otro navegador se muestra la misma configuración
```

La prueba de Playwright personaliza la silla gamer con tapizado azul y estructura de madera. Activa **Compartir** con el teclado, lee el portapapeles y confirma las tres opciones en una sesión aislada que parte de otros valores guardados. Una segunda prueba verifica el enlace, el foco y el cierre cuando el portapapeles está bloqueado. Las pruebas unitarias cubren las 30 combinaciones disponibles, enlaces incompletos o inválidos y el contorno de la eñe para el título 3D.

## Implementación

- El enlace usa los parámetros `modelo`, `color` y `material`. Zustand aplica la configuración válida del enlace sobre las preferencias guardadas del navegador al cargar la aplicación. La dirección copiada se genera con la selección del momento.
- El título visible usa `TextGeometry` de Three.js en un lienzo que renderiza bajo demanda. El encabezado HTML conserva el texto para lectores de pantalla y sirve de alternativa si el lienzo del título falla. Se compuso la eñe a partir de los contornos de `n` y `~`. [Fuente Helvetiker](https://github.com/mrdoob/three.js/blob/dev/examples/fonts/helvetiker_bold.typeface.json) · [Licencia](../public/licenses/helvetiker.txt)
- La escena principal renderiza bajo demanda, limita la densidad de píxeles a 1,5 y calcula sombras de contacto a 256 × 256 con un solo ciclo de desenfoque. La vista explosionada solicita nuevos fotogramas hasta que termina de moverse.
- `?perf=1` habilita el renderizado continuo y carga el medidor de r3f-perf en un paquete aparte. [Documentación de r3f-perf](https://github.com/utsuboco/r3f-perf)

## Verificación local

Medición del 9 de diciembre de 2026 con la compilación de producción en Chrome para Windows, a 1280 × 800 y densidad de píxeles 1. Se tomó la lectura de r3f-perf ocho veces por vista durante giros repetidos tras encuadrar la silla.

| Modelo | Vista | Mínimo observado | Máximo observado |
| --- | --- | ---: | ---: |
| Ergonómica | Normal | 106,4 FPS | 149,0 FPS |
| Ergonómica | Explosionada | 143,3 FPS | 148,4 FPS |
| Gamer | Normal | 84,8 FPS | 145,1 FPS |
| Gamer | Explosionada | 134,5 FPS | 144,8 FPS |

Las cuatro mediciones superaron 30 FPS en este equipo. Se verificó la rotación de ambas sillas con las flechas y la activación de **Compartir** con `Tab` e `Intro`. El contraste calculado para **Compartir** fue de 11,93:1 en el tema normal.

## Auto-revisión

Revisé qué datos era necesario compartir y dejé la selección en tres parámetros que se pueden inspeccionar y validar. Probé la precedencia entre la URL y la configuración local con valores distintos en las dos sesiones. La prueba del portapapeles bloqueado confirmó que el visitante puede copiar el enlace y volver al botón usando el teclado. Durante la revisión visual detecté que Helvetiker carecía de la eñe y añadí el contorno junto con una prueba de regresión.

## Reflexión del sprint

- **Qué funcionó.** La prueba de extremo a extremo permitió verificar la historia desde la personalización hasta la apertura del enlace. El diagnóstico opcional hizo posible medir el visor desde una URL.
- **Qué mejorar.** Medir también en un teléfono con GPU de gama media y registrar el tiempo de carga inicial. Vite todavía señala el tamaño del paquete principal y la instalación avisa sobre dependencias indirectas de r3f-perf.

## Seguimiento

La historia de usuario corresponde a [SILLA3D-10](https://tourvirtual3d.atlassian.net/browse/SILLA3D-10) y la tarea de rendimiento y publicación corresponde a [SILLA3D-19](https://tourvirtual3d.atlassian.net/browse/SILLA3D-19). La verificación de producción se hace en [Vitrina 3D en Vercel](https://vitrina-sillas-3d.vercel.app/).
