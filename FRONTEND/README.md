# Cinerama · Frontend React

Aplicación React con Vite conectada a la API de `BACKEND`.

## Ejecutar

Requiere Node.js 22.12 o superior. Primero, desde la raíz del repositorio, inicia PostgreSQL y el backend:

```sh
docker compose up --build -d db backend
```

Luego, desde esta carpeta:

```sh
npm ci
npm run dev
```

Abre <http://localhost:5173>. La ruta de inicio es `/WebHome`.

## Comprobar

```sh
npm run lint
npm run build
npm run format:check
```

## Organización

- `src/App.jsx`: rutas y composición principal.
- `src/features/public/pages`: pantallas públicas.
- `src/features/public/components`: elementos compartidos.
- `src/features/public/styles`: estilos del sitio.
- `public`: recursos estáticos.

## Alcance de esta entrega

El sitio público permite consultar la cartelera, elegir butacas y registrar reservas. El acceso y el registro usan JWT; las credenciales se escriben manualmente y los nuevos registros reciben el rol `CLIENTE`. No realiza cobros.

## Integración con el backend

La cartelera, los cines, las funciones, la disponibilidad de asientos y la creación de reservas se consultan en `/api`. Vite reenvía esas peticiones a `http://localhost:8080` durante el desarrollo. Con Docker Compose, el frontend compilado se sirve en <http://localhost:3000> y Nginx reenvía `/api` al contenedor del backend.

Las reservas se persisten en PostgreSQL. Al iniciar sesión, la cuenta carga el historial del usuario desde la API; las reservas de invitado y el comprobante actual también se conservan en este navegador. El formulario de tarjeta es solo una simulación local: los datos de tarjeta no se envían a la API ni se guardan.

El panel de administración completo requiere el rol `ADMIN`. `OPERARIO` solo puede abrir la pantalla de validación; esa validación todavía usa datos locales de demostración.

La tarifa de demostración es S/ 12 los martes, S/ 13 los lunes y miércoles, y S/ 19 de jueves a domingo. También es S/ 19 en preestrenos y feriados nacionales peruanos. Las fechas no laborables decretadas por la PCM se mantienen en `src/features/public/utils/pricing.js` y deben actualizarse cuando se publiquen; consulta el calendario oficial en <https://www.gob.pe/feriados>.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
