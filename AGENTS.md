# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project overview

Money Meter is a personal finance app for tracking debit/credit transactions ("Pencatatan Transaksi").
Users register, log in, manage categories and transactions, and view reports.

- **Backend**: Spring Boot 3.3.3, Java 21, Maven, Spring Data JPA, Spring Security with JWT, Swagger/OpenAPI.
- **Frontend**: React 18 + TypeScript + Vite, Tailwind CSS, shadcn/ui (Radix), react-router-dom, axios.
- **Database**: PostgreSQL (see `compose.yaml`); `docker-compose.yml` uses MySQL 8 (the backend has a MySQL driver).

## Repository layout

- `backend/` – Spring Boot app (`com.gb.moneymeter`), Maven wrapper included.
- `frontend/` – Vite React app.
- `compose.yaml` – production-style deployment (app image + PostgreSQL).
- `docker-compose.yml` – local stack (backend + frontend + MySQL).
- `supervisord.conf` – runs MySQL and the Spring Boot jar in one container.
- `image.png` – ERD referenced by `README.md`.

## Commands

Backend (run from `backend/`):

```bash
./mvnw spring-boot:run     # start dev server (port 8080)
./mvnw test               # run tests
./mvnw clean package      # build the jar
```

Frontend (run from `frontend/`):

```bash
npm install
npm run dev     # Vite dev server (port 5173)
npm run build   # tsc -b && vite build
npm run lint    # eslint
```

Docker:

```bash
docker compose up -d      # check which compose file applies before using
```

## Configuration

The backend has no defaults for these; they must be provided as environment variables
(read in `backend/src/main/resources/application.properties`):

- `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`
- `SPRING_JPA_HIBERNATE_DDL_AUTO`, `SPRING_JPA_DATABASE_PLATFORM`

The frontend reads `VITE_APP_BACKEND_URL` from `frontend/.env.local` (e.g. `http://localhost:8080/api`).

## API

- Base path is `/api`:
  - `/api/auth` – login, register, update, get-by-email
  - `/api/category` – CRUD categories
  - `/api/transaction` – CRUD transactions
- JWT bearer authentication. Only `/api/auth/login`, `/api/auth/register`, and Swagger
  (`/v3/api-docs/**`, `/swagger-ui/**`) are public – see `configurations/SpringSecurity.java`.
- CORS is restricted to `http://localhost:5173`.

## Conventions

- Backend is layered: `controllers` → `services` (interface + `*Impl`) → `repositories` → `entities`.
  DTOs live in `dto/` with separate request/response types per domain.
- Frontend API calls are centralized in `frontend/src/api.ts`, grouped as `apiAuth`,
  `apiCategory`, `apiTransaction`. The JWT is stored in the `token` cookie.
- UI primitives in `frontend/src/components/ui/` come from shadcn – prefer composing them
  over writing new base components. Shared types live in `frontend/src/types/`.
- Use the `@/` import alias in the frontend (configured in `vite.config.ts` and `tsconfig.app.json`).

## Gotchas

- `frontend/.env.local` and `.env` may contain local values/secrets; do not commit or overwrite them.
- The frontend build runs TypeScript in strict mode with `noUnusedLocals`/`noUnusedParameters` –
  unused imports or variables fail `npm run build`.
- The JWT is decoded client-side (`jwt-decode`) and also validated server-side (`utils/JwtUtil.java`).
- There is no test coverage beyond the default Spring Boot context test; verify changes by running
  the app or adding tests where practical.
