# Skybox Viewer - Three.js React Project

Un proyecto interactivo desarrollado con React, TypeScript y Three.js que implementa skyboxes 3D inmersivos con modelos animados.

## Características

- **Skybox Procedural**: Fondo 3D generado dinámicamente con gradientes y estrellas
- **Soporte para Modelos 3D**: Carga modelos .glb/.gltf con animaciones automáticas
- **Sistema de Iluminación**: Iluminación ambiental, direccional y puntual
- **Controles de Cámara**: OrbitControls para explorar la escena 3D
- **Interfaz Interactiva**: Panel de control para pausar/reanudar animaciones
- **Responsive**: Se adapta automáticamente al tamaño de la ventana
- **Fallback Robusto**: Cubo animado cuando no se encuentra el modelo 3D

## Tecnologías Utilizadas

- **React 18** con hooks
- **TypeScript** para type safety
- **Vite** como build tool
- **Three.js** para renderizado 3D
- **OrbitControls** para navegación de cámara
- **GLTFLoader** para modelos 3D

## Instalación

```bash
# Clonar el repositorio
git clone [url-del-repositorio]

# Navegar al directorio
cd skyboxes

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

## Uso

1. **Navegación**:

   - **Mouse**: Rotar cámara
   - **Scroll**: Zoom in/out
   - **Arrastrar**: Pan de cámara

2. **Controles**:

   - Botón de pausa/reanudación de animaciones
   - Panel de información de estado

3. **Agregar contenido**:
   - Modelos 3D: Colocar archivos `.glb` o `.gltf` en `/public/models/`
   - Texturas de Skybox: Colocar imágenes en `/public/space/` (px.png, nx.png, py.png, ny.png, pz.png, nz.png)

## Estructura del Proyecto

```
src/
├── components/
│   └── SkyboxViewer.tsx    # Componente principal 3D
├── App.tsx                 # Aplicación principal
└── index.css              # Estilos globales

public/
├── models/                 # Modelos 3D (.glb/.gltf)
└── space/                  # Texturas del skybox
```

## Configuración

### Personalizar Skybox

Modifica las rutas en `App.tsx`:

```tsx
<SkyboxViewer
  skyboxPath="/tu-carpeta-de-texturas/"
  modelPath="/models/tu-modelo.glb"
/>
```

### Ajustar Iluminación

En `SkyboxViewer.tsx`, puedes modificar:

- Intensidad de luces
- Posiciones de las fuentes de luz
- Colores de iluminación
- Sombras

## Requisitos

- Node.js 16+
- npm o yarn
- Navegador compatible con WebGL

## Agradecimientos

- [Three.js](https://threejs.org/) por el motor 3D
- [React](https://reactjs.org/) por el framework
- [Vite](https://vitejs.dev/) por el build tool
- Comunidad open source por recursos y ejemplos

```js
export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
