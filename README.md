# Proyecto-cinerama

[![CI: build y pruebas](https://github.com/Fabriziofc12/Proyecto-cinerama/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/Fabriziofc12/Proyecto-cinerama/actions/workflows/ci.yml)
[![Calidad del frontend](https://github.com/Fabriziofc12/Proyecto-cinerama/actions/workflows/frontend-quality.yml/badge.svg?branch=develop)](https://github.com/Fabriziofc12/Proyecto-cinerama/actions/workflows/frontend-quality.yml)

## 🌐 Enlaces públicos

| Servicio | URL |
|---|---|
| **Frontend** | https://fabriziofc12.github.io/WebHome |
| **Backend** | https://cinerama-backend-00fo.onrender.com |

## 👥 Integrantes

| Nombre |
|---|
| Salin Fabrizio Flores Condori |
| Anthony Carlos De La Cruz |
| Daniela Astohuaman Espino |
| Marcelo Alessandro Herrera Farfan |
| Matheus Manolo Chavez Fernandez |

---

- `BACKEND/`: aplicación Spring Boot.
- `FRONTEND/`: aplicación React. Consulta [las instrucciones del frontend](FRONTEND/README.md) para ejecutarla.

## Ejecutar el proyecto completo con Docker

1. Copia `.env.example` a `.env` y reemplaza `DB_PASSWORD`, `SPRING_DATASOURCE_PASSWORD` y `JWT_SECRET` por valores aleatorios locales. Mantén iguales las dos contraseñas de PostgreSQL. `JWT_ISSUER` y `JWT_ACCESS_TOKEN_EXPIRATION_SECONDS` configuran el emisor y la vigencia del access token. El `.env` está excluido de Git.
2. Desde la raíz, ejecuta `docker compose up --build`.
3. Abre <http://localhost:3000>. Este modo sirve el frontend compilado con Nginx.

### Ejecutar el frontend local con Vite

Para desarrollar con Vite en el puerto `5173`, inicia primero la base de datos y el backend desde la raíz:

```sh
docker compose up --build -d db backend
```

Luego, desde `FRONTEND/`, instala dependencias y ejecuta Vite:

```sh
npm ci
npm run dev
```

Abre <http://localhost:5173>. Vite reenvía `/api` al backend local en `localhost:8080`.

PostgreSQL crea el esquema y carga los datos de demostración únicamente al inicializar un volumen vacío. Los SQL están separados por dependencia en `BACKEND/src/main/resources/db/`: referencias, cines y salas, películas, funciones y asientos, usuarios de prueba y reservas. Los afiches y las imágenes de sedes se tomaron de `FRONTEND/src/data/store.js`; los campos que el esquema todavía no modela (por ejemplo, gerente y estado/tipo de sala) siguen siendo propios del mock del panel.

### Cuentas locales de demostración

Escribe las credenciales manualmente en la pantalla de acceso; no se autocompletan. Son cuentas de desarrollo y no deben usarse en producción. Para evitar publicar contraseñas en el repositorio, los accesos se comparten por separado:

| Rol | Correo |
| --- | --- |
| Administrador | `admin@cinerama.com` |
| Operario | `anna.martinez@cinerama.com` |
| Cliente | `cliente.demo@example.test` |

No subas el archivo `.env`. En una base ya existente, los scripts de inicialización no se vuelven a ejecutar automáticamente; respalda los datos y revisa la migración necesaria antes de aplicar cambios. `90-user-role-migration.sql` es la migración para bases previas que aún no tienen la columna `rol`; las semillas no se deben volver a ejecutar a ciegas. No elimines el volumen de Docker si contiene datos que quieras conservar.

## Avance v0.4.0

- Se corrige que usuarios no autenticados podían reservar películas y asientos: `POST /api/reservas` ahora requiere autenticación y el frontend redirige al login antes de mostrar el mapa de asientos.
- Se agrega `CorsConfig.java` configurable por variable de entorno `CORS_ALLOWED_ORIGINS` para permitir peticiones desde el frontend desplegado.
- El puerto del backend ahora lee la variable `PORT` inyectada por la plataforma de despliegue (Render).
- Se expone el endpoint `/actuator/health` para los health checks de Render.
- Se prepara el `compose.yml` comentado instrucción por instrucción.
- Se actualiza el CI para incluir build y pruebas del backend junto al frontend.
- Se despliega el backend en Render y la base de datos en Neon, conectados al frontend en GitHub Pages.

## Avance v0.3.0

- Se actualizó el cálculo de tarifas de demostración según el día, los feriados y los preestrenos.
- Se reforzaron las validaciones de selección y reserva de butacas, y se muestran los códigos de asiento en el comprobante.
- Se incorporaron workflows de GitHub Actions para ejecutar build y pruebas, además de ESLint y la comprobación de formato del frontend.

<img width="1362" height="1166" alt="image" src="https://github.com/user-attachments/assets/d585a43f-7ecf-4243-a184-3a6934243d81" />

# Proyecto-cinerama - Web Application

Sistema web completo para una cadena de cines que permite a los usuarios explorar la cartelera de películas, consultar sedes, filtrar funciones por ciudad y fecha, y realizar la reserva e interactuar con el mapa interactivo de asientos en tiempo real.

---

## 🚀 características Principales

* **Cartelera con Filtros Dinámicos:** Búsqueda de películas por ciudad, cine, fecha, género, idioma y formato (2D/3D).
* **Detalle de Película:** Información completa con sinopsis, clasificación por edad, formato de audio y tráiler.
* **Directorio de Cines:** Consulta de sedes disponibles agrupadas por ciudad y formatos habilitados.
* **Gestión de Horarios y Funciones:** Visualización en tiempo real de los bloques de horarios de proyección por película y cine.
* **Selección Interactiva de Asientos:** Mapa visual de la sala con estados en vivo (*Disponible*, *Seleccionado*, *Ocupado*).
* **Cálculo Automático de Precios:** Resumen detallado de la compra antes de confirmar la reserva.

---

## 🛠️ Tecnologías Utilizadas

* **Frontend:** Single Page Application (React / HTML5 / CSS3 / TypeScript / JavaScript).
* **Backend:** REST API (Java con Spring Boot).
* **Base de Datos:** PostgreSQL.

* Requisitos Previos
Antes de ejecutar este proyecto, asegúrate de tener instalado:

- Java JDK 17 o superior
- Node.js (v18+) & npm / yarn
- PostgreSQL (v14+)

🗄️ Estructura de la Base de Datos
ciudades: Almacena las ciudades disponibles.

- cines: Registra los cines asociados a una ciudad (ciudad_id).
- salas: Define las salas de cada cine (cine_id).
- asientos: Contiene las butacas asignadas a cada sala (sala_id).
- peliculas: Información general de las películas (título, sinopsis, tráiler, estreno).
- generos, idiomas, formatos: Tablas maestras para los filtros de búsqueda.
- pelicula_generos, pelicula_idiomas, pelicula_formatos: Tablas intermedias para asociar filtros a películas.
- funciones: Programa los horarios de proyección relacionando película, sala, formato e idioma.
- usuarios: Almacena las cuentas de los usuarios registrados.
- reservas: Registra las compras realizadas por usuarios o invitados (funcion_id, monto_total).
- detalle_reservas: Asigna las asientos específicos comprados dentro de una reserva.

