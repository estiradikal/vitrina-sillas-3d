# Vitrina 3D de Sillas Ergonómicas y Gamer

Una aplicación web interactiva desarrollada con React, Vite y React Three Fiber que permite a los usuarios explorar y visualizar modelos 3D de sillas de oficina (Ergonómica y Gamer) desde cualquier ángulo, con controles de rotación y zoom optimizados.

## Demo en Vivo

Puedes ver la aplicación desplegada y funcionando en el siguiente enlace:

**[https://vitrina-sillas-3d.vercel.app/](https://vitrina-sillas-3d.vercel.app/)**

## Características Principales (Sprint 1)

Este proyecto fue desarrollado siguiendo la metodología ágil SCRUM. Las funcionalidades implementadas corresponden al Sprint 1, que incluye:

- Visualización 3D Interactiva (HU-01): Renderizado de modelos 3D (`.glb`) con capacidad de rotación de 360 grados y zoom.
- Selector de Producto: Interfaz de usuario para alternar fluidamente entre la silla Ergonómica y la Gamer, actualizando dinámicamente el modelo 3D y la información del producto (nombre y precio).
- Diseño Responsive (HU-02): La escena 3D y la interfaz gráfica se adaptan a diferentes tamaños de pantalla.
- Control de Zoom Inteligente: Implementación de límites de cámara para asegurar que los modelos siempre se visualicen en su tamaño óptimo, evitando que se pierdan en el lienzo.
- Interfaz de Usuario Premium: Diseño oscuro, tipografía moderna y componentes flotantes que no interfieren con la interacción del modelo 3D.

## Stack Tecnológico, Librerías y Versiones

Para garantizar el correcto funcionamiento de la aplicación, se utilizaron las siguientes herramientas y librerías:

### Entorno de Ejecución y Gestión de Paquetes
- **Node.js:** v20.19.0 o superior (Requerido por Vite).
- **npm:** v10.0.0 o superior (Gestor de paquetes).

### Núcleo del Frontend
- **Vite:** v6.0.0 o superior (Herramienta de construcción y servidor de desarrollo).
- **React:** v18.3.1 o superior (Biblioteca principal de UI).
- **React DOM:** v18.3.1 o superior (Renderizador de React para el navegador).
- **ESLint:** v9.0.0 o superior (Herramienta de análisis estático de código para mantener buenas prácticas).

### Gráficos 3D y Utilidades
- **Three.js:** v0.170.0 o superior (Motor principal de gráficos 3D).
- **@react-three/fiber:** v8.17.0 o superior (Renderizador de React para Three.js).
- **@react-three/drei:** v9.114.0 o superior (Colección de abstracciones y utilidades para React Three Fiber, como OrbitControls, Bounds, Center y Environment).

### Herramientas de Desarrollo y Despliegue
- **Visual Studio Code:** Editor de código.
- **Git:** Sistema de control de versiones (v2.40.0 o superior).
- **GitHub:** Plataforma de alojamiento del repositorio de código.
- **Vercel:** Plataforma de despliegue en la nube (CI/CD).
- **Sketchfab:** Plataforma de origen de los modelos 3D en formato `.glb`.

## Requisitos Previos

Antes de ejecutar este proyecto, asegúrate de tener instalado:
- Node.js 20.19 o Node.js 22.12 y posteriores, según los requisitos de Vite.
- npm.

## Instalación y Ejecución Local

Sigue estos pasos para clonar y ejecutar el proyecto en tu máquina:

1.  Clona el repositorio:
    ```bash
    git clone https://github.com/estiradikal/vitrina-sillas-3d.git
    cd vitrina-sillas-3d
    ```

2. Instala las dependencias del archivo de bloqueo y abre la dirección que indica Vite.

   ```sh
   npm ci
   npm run dev
   ```

## Física de la vista explosionada

Pulsa **Vista Explosionada** para impulsar cada pieza desde su encaje. Un resorte amortiguado guía cada pieza a lo largo de su recorrido y produce un rebote corto antes de estabilizarse. La masa relativa se estima a partir del tamaño de cada pieza en el modelo.

**Vista Normal** cambia el destino de los resortes al encaje original. Si cambias de vista durante el movimiento, cada pieza conserva su velocidad y responde al nuevo destino. La simulación usa la ecuación del resorte amortiguado con el tiempo transcurrido entre fotogramas. [Código de la simulación](src/components/explosionPhysics.js)

Al activar **Vista Explosionada**, se reproduce un estallido corto generado en el navegador. El emisor está anclado al reposabrazos derecho y la cámara actúa como oyente. Con audífonos puedes comparar la dirección del sonido al abrir la silla desde lados opuestos. [Código del audio posicional](src/components/ExplosionAudio.jsx)

## Acabados 3D

Abre **Material** y elige un acabado en cualquiera de las dos sillas.

- **Tejido GLSL** dibuja hilos entrecruzados a partir de las coordenadas UV del tapizado y usa el color elegido. El código del shader está en [chairFinishMaterials.js](src/components/chairFinishMaterials.js).
- **Tejido TSL** genera la trama y modula su rugosidad con nodos de Three.js. El panel indica si el visor inicializó **WebGPU** o **WebGL 2**. Los nodos y la inicialización están en [TslChairViewer.jsx](src/components/TslChairViewer.jsx).
- **MatCap cromado** aplica a la base reflejos precalculados en una textura generada por código. Cambia a **Original** para comparar con el material PBR de Metal.

## Compartir una silla

Elige la silla, el color del tapizado, el material de la estructura y el acabado. **Compartir** copia un enlace que restaura esas opciones al abrirlo. Si el navegador bloquea el portapapeles, el enlace aparece seleccionado para copiarlo con `Ctrl+C` o `Cmd+C`.

Puedes activar **Compartir** con `Tab` e `Intro`. Enfoca el visor 3D con `Tab` y usa las flechas para girar la silla, o las teclas `+` y `-` para ajustar el zoom.

## Pruebas, diagnóstico y despliegue

```sh
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
```

La suite de navegador compila el sitio y verifica el portapapeles, la restauración de las opciones en otra sesión y la copia manual cuando se deniega el permiso. Para usar un navegador instalado, configura `PLAYWRIGHT_CHANNEL` con `chrome` o `msedge`.

Agrega `?perf=1` a la URL para mostrar los FPS. El visor usa r3f-perf en los acabados Original, GLSL y MatCap. En Tejido TSL calcula los FPS a partir del tiempo entre fotogramas de la escena. El uso habitual renderiza la escena cuando hay cambios.

Vercel compila la rama `main` con `npm run build` y sirve la carpeta `dist`. Consulta los criterios de aceptación, las mediciones y la revisión en [Sprint 4](docs/sprint-4.md).
