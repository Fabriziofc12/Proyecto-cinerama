# 🎬 Cinerama Backend API

Este es el proyecto backend del sistema de gestión y venta de entradas "Cinerama", desarrollado con **Java 25**, **Spring Boot 4.1.1** y **PostgreSQL**.

## 🏗 Arquitectura del Proyecto

El proyecto sigue una arquitectura en capas basada en dominio, aislada de la siguiente manera:

- **Capa de Persistencia (`persistence`)**: Contiene las entidades JPA (`entity`) estrictamente mapeadas al modelo de base de datos relacional, y los repositorios de Spring Data (`repository`) con queries optimizadas.
- **Capa de Transferencia (`dto`)**: Records inmutables de Java utilizados para tipar de manera estricta los JSONs de entrada (Requests) y salida (Responses) de la API, incluyendo validaciones de *Jakarta*.
- **Capa de Servicios (`service`)**: (*En desarrollo*) Orquesta las reglas de negocio, maneja la transaccionalidad (`@Transactional`) y contiene la lógica pesada del sistema.
- **Capa de Controladores (`controller`)**: (*En desarrollo*) Expone la funcionalidad mediante una API RESTful estándar hacia el cliente React.

## Ejecutar con Docker Compose

Desde la raíz del repositorio, copia `.env.example` a `.env`, cambia `DB_PASSWORD` y `SPRING_DATASOURCE_PASSWORD` al mismo valor y configura `JWT_SECRET` con una clave aleatoria de al menos 32 bytes. `JWT_ISSUER` debe ser un identificador URI válido y `JWT_ACCESS_TOKEN_EXPIRATION_SECONDS` define la vigencia del access token. Compose lee ese archivo, publica PostgreSQL solo en `localhost:5433` y pasa sus variables al backend; dentro de Docker, el backend usa `db:5432`. Luego ejecuta:

```sh
docker compose up --build
```

La aplicación queda en <http://localhost:3000>. Compose crea PostgreSQL, ejecuta en orden los scripts `01-schema.sql`, `02-reference-data.sql`, `03-cinema-data.sql`, `04-movie-data.sql`, `05-screening-data.sql`, `06-demo-users.sql`, `07-demo-reservations.sql` y `90-user-role-migration.sql` en una base nueva, y conecta el backend y frontend dentro de la red de Docker.

Para usar el frontend de desarrollo en <http://localhost:5173>, inicia desde la raíz `docker compose up --build -d db backend`. Después ejecuta `npm ci` y `npm run dev` desde `FRONTEND/`. Vite reenvía `/api` a `localhost:8080`; Compose publica ese puerto solo en la interfaz local.

Los scripts de inicialización solo se ejecutan cuando el volumen de PostgreSQL está vacío. En una base existente, respalda primero los datos y aplica únicamente las migraciones necesarias. `90-user-role-migration.sql` agrega la columna `rol` en bases anteriores; las semillas no son una migración automática y no se deben volver a ejecutar a ciegas. No elimines el volumen si contiene información que quieras conservar.

## Ejecutar el backend localmente

Requiere JDK 25 y PostgreSQL. Al ejecutar Spring Boot fuera de Compose, configura `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` y `JWT_SECRET` como variables de entorno; por ejemplo, la URL local del `.env` usa `localhost:5433`. Spring Boot no carga `.env` por sí solo. No guardes secretos en `application.properties`. Crea la base de datos y ejecuta los scripts SQL de inicialización antes de iniciar la aplicación:

```sh
./mvnw spring-boot:run
```

La API queda en `http://localhost:8080/api`. Vite reenvía `/api` al backend local cuando el frontend se ejecuta con `npm run dev`.

La autenticación usa JWT Bearer con expiración de una hora. El registro público siempre crea usuarios `CLIENTE`; `ADMIN` y `OPERARIO` se asignan únicamente mediante datos de configuración controlados. `OPERARIO` puede consultar reservas por ID, pero no listar reservas ajenas, administrar usuarios ni modificar el catálogo. La validación QR del panel aún utiliza datos locales de demostración. Las credenciales se escriben manualmente en la pantalla de acceso.

Las cuentas de demostración para `ADMIN`, `OPERARIO` y `CLIENTE` se cargan desde `06-demo-users.sql`; las contraseñas se almacenan como hashes BCrypt. Comparte las credenciales de presentación por separado y no las incluyas en documentación o commits. Estas cuentas son solo para desarrollo, no para producción.

## Reglas de Negocio Destacadas (Implementadas en BD y Repositorios)

- **Control de Concurrencia**: Las compras de asientos se manejan mediante Bloqueo Pesimista (Pessimistic Locking) a nivel base de datos para evitar que dos usuarios compren la misma butaca simultáneamente.
- **Detección de Traslape**: Las colisiones de horarios entre proyecciones (funciones) en una misma sala se detectan mediante queries nativas espaciales (intervalos) en la base de datos antes de impactar el horario.
- **Inmutabilidad Financiera**: Los detalles de reserva clonan y fijan el precio histórico del momento de compra, ignorando futuras variaciones en el precio base de la función.

## 🛠 Tecnologías Utilizadas

- **Spring Boot Web** (REST API)
- **Spring Data JPA** (Hibernate ORM)
- **PostgreSQL Driver**
- **Lombok** (Generación de código boilerplate de manera segura)
- **Jakarta Validation** (Validación semántica de DTOs)

La selección pública de películas, cines, funciones y asientos consume la API. Las reservas de demostración se guardan en PostgreSQL; el formulario de pago sigue siendo simulado y nunca envía ni almacena datos de tarjeta.
