# proyecto_mingeso

AutoFix: Evaluación 1 de Métodos y Técnicas de Ingeniería de Software (USACH, curso 13166). La visión general y
el mapeo de cada HU al código están en `README.md`.

## Estructura
- `autofix-backend/`: Spring Boot 3.3, Java 17, Maven wrapper. Paquete `edu.mtisw.autofixbackend`, organizado en
  capas: `controllers → services → repositories → entities`, más `dtos/` y `config/`. Desde la Evaluación 3 usa
  inyección por constructor (`private final`) y DTOs `record` en los `@RequestBody`, para que SonarQube no marque
  code smells; no volver a `@Autowired` por campo ni recibir entidades JPA en los controladores.
- `autofix-frontend/`: React + Vite + MUI + keycloak-js. Sigue el estilo de `payroll-frontend`:
  `services/*.service.js` sobre `http-common.js` con un interceptor que agrega el Bearer token.
- `deployment/`: docker-compose (postgres, keycloak, backend×3, frontend×3, nginx-backend, nginx-frontend), los
  `.conf` de nginx, el realm de Keycloak y `scripts/seed_data.py`.
- `.github/workflows/`: backend.yml y frontend.yml (test → build → push a Docker Hub).
- `material_curso/`: material descargado de uVirtual (clases, código del profesor, enunciado, rúbrica,
  transcripciones de los videos). Está en `.gitignore`.
- `performance-tests/`: scripts K6 (load, stress, volume) del reporte R2 y semillas SQL. Evaluación 3.
- `entregables_eval3/`: Word, Excel y cuestionario SUS de la Evaluación 3. Guía completa en `EVALUACION3.md`.
- `docs/`: guía de presentación en PDF y su fuente. Está en `.gitignore`.

## Comandos
- Tests y cobertura: `cd autofix-backend && ./mvnw clean test`. JaCoCo hace fallar el build si la cobertura de
  `services` baja de 90 %.
- Jar: `./mvnw clean package -DskipTests`
- Frontend: `npm run dev` / `npm run build`
- Pruebas funcionales: `cd autofix-frontend && npx playwright test`. Por defecto van contra el stack en
  `http://localhost:8088`; `BASE_URL` cambia el destino. Ver `EVALUACION3.md`.
  La navegación de las pruebas se acota a `getByRole('navigation', { name: 'Menú principal' })`: no renombrar ese
  `aria-label` ni las etiquetas de los campos sin ajustar las pruebas.
- Stack local: en este equipo solo existe `docker-compose` v1 (no `docker compose`) y el puerto 80 está ocupado.
  Usar `deployment/.env` con `PUBLIC_PORT=8088` y `PUBLIC_HOST=localhost:8088`, con las imágenes
  `local/autofix-*`. En compose v1, recrear un servicio falla con `KeyError: 'ContainerConfig'`; hay que hacer
  `rm -sf` antes de `up`.

## Convenciones
- Comunicación en español.
- Las reglas de negocio puras (tablas del enunciado) van en `RepairCostService`; la orquestación con la BD va en
  `RepairService`.
