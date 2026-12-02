# Quote & Bind · evaluación fullstack

Aplicación de cotización y emisión de pólizas. El frontend usa Next.js con SSR, Tailwind y componentes siguiendo las convenciones de shadcn/ui. El backend consta de dos procesos NestJS independientes, PostgreSQL y TypeORM. TypeORM reemplaza a Prisma por decisión del solicitante.

## Arquitectura

- **Quote Service** (3001): catálogos, cálculo de prima y persistencia de cotizaciones.
- **Policy Service** (3002): autenticación JWT y emisión/consulta de pólizas. Consulta la cotización por HTTP al Quote Service antes de emitir. Ambos servicios comparten PostgreSQL en este ejercicio; para un despliegue independiente convendría separar sus bases y resolver la consistencia entre servicios.
- **Next.js** (3000): carga inicial de catálogos en el servidor y Server Actions para operaciones. El JWT se guarda en cookie HttpOnly, SameSite=Lax, Secure en producción; el servidor de Next lo envía como Bearer al servicio de pólizas. La emisión requiere confirmación y las pólizas solo son visibles para su propietario.
- El cálculo es determinista y sus importes son ilustrativos, en USD; no representa una tarifa actuarial. Los catálogos son configuración versionada en `back/src/domain/catalogs.ts`, con tres coberturas disponibles para cada tipo.
- Las tablas tienen migración explícita de TypeORM; una restricción única en `policies.quoteId` evita dobles emisiones incluso bajo concurrencia. El acceso directo a PostgreSQL está limitado a la configuración de cada proceso.

## Arquitectura hexagonal del backend

La lógica se organiza en `back/src/domain` (modelos, reglas de tarifa y errores) y `back/src/application` (casos de uso y puertos). Los casos de uso dependen de interfaces, no de NestJS, TypeORM, HTTP o JWT. Los controladores NestJS son adaptadores de entrada; `back/src/adapters` contiene adaptadores de salida para TypeORM, consulta HTTP de cotizaciones, bcrypt y JWT. Los módulos NestJS conectan los adaptadores con los casos de uso. El filtro HTTP traduce errores de aplicación al formato Problem Details. La configuración y migraciones de PostgreSQL permanecen en `back/src/core/database.ts`.

## Requisitos e instalación

Node.js 24, npm y PostgreSQL local disponibles. No se necesita Docker.

1. `cd back && npm ci`
2. Copia `back/.env.example` a `back/.env` y configura `DATABASE_URL`, `JWT_SECRET` (mínimo 32 caracteres aleatorios), `SEED_EMAIL` y `SEED_PASSWORD` (mínimo 12 caracteres). Codifica los caracteres especiales de la contraseña de PostgreSQL en la URL. Crea previamente la base de datos y garantiza que el usuario tenga permisos para crear tablas. No compartas ni subas `.env`.
3. Desde `back`, ejecuta `npm run db:setup`. Aplica migraciones y crea o actualiza el usuario inicial. El comando modifica la contraseña del usuario configurado si ya existe.
4. Ejecuta `npm run start:prod` en `back` para iniciar Quote Service; en otra terminal, `npm run start:policy` para Policy Service. `db:setup` ya compila el backend; vuelve a ejecutar `npm run build` después de cambiar código.
5. `cd front && npm ci`, copia `.env.example` a `.env.local` y ejecuta `npm run dev`. Abre http://localhost:3000. Para producción, `npm run build && npm start`.

En este espacio de trabajo ya se crearon los archivos locales de entorno, se aplicó la migración a la base configurada y se generó una contraseña inicial. Consulta `SEED_EMAIL` y `SEED_PASSWORD` en `back/.env` para iniciar sesión. Ajusta `DATABASE_URL` si tu nombre de base o usuario difiere de `postgres`.

## API

Documentación interactiva: http://localhost:3001/docs y http://localhost:3002/docs.

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/catalogs/insurance-types` | Público |
| GET | `/catalogs/coverages?insuranceType=AUTO` | Público |
| GET | `/catalogs/locations` | Público |
| POST | `/quotes` | Público; recibe `insuranceType`, `coverage`, `age` (18–100), `location` |
| GET | `/quotes/:id` | Público |
| POST | `/auth/login` | Público; recibe `email` y `password`, retorna `accessToken` |
| POST | `/policies` | Bearer JWT; recibe `quoteId` |
| GET | `/policies` | Bearer JWT; lista las pólizas del propietario |
| GET | `/policies/:id` | Bearer JWT; propietario |

En el frontend, **Mis pólizas** permite iniciar sesión, consultar las pólizas emitidas y guardar el listado como PDF mediante el diálogo de impresión del navegador.

Los errores se devuelven como `application/problem+json` con `type`, `title`, `status`, `detail` e `instance`. El login está limitado por IP en memoria (10 peticiones/minuto en Policy Service); en despliegues con múltiples instancias se requiere almacenamiento compartido y configuración explícita de proxies. Los JWT expiran a los 15 minutos. Los servicios escuchan en loopback por defecto; para exposición pública se necesita un proxy con TLS y límites adecuados. El ejemplo no implementa recuperación de contraseña, revocación anticipada ni gestión de usuarios.

## Verificación

En cada proyecto: `npm run lint`, `npm test`, `npm run build`. En backend también existe `npm run test:e2e`. La prueba de frontend cubre el recorrido de cotización y emisión mediante mocks; el cálculo de prima tiene prueba unitaria. El pipeline de GitHub Actions instala dependencias, ejecuta lint y tests, y compila ambos proyectos. Para comprobar integración real ejecuta ambos servicios y realiza el flujo desde la interfaz con PostgreSQL activo.
