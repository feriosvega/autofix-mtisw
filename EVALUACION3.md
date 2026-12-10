# Evaluación 3: pruebas funcionales y no funcionales de AutoFix

Se evalúa la aplicación de la Evaluación 1 (rama `main`): un monolito Spring Boot con frontend React y Keycloak.
Todo se puede ejecutar en local.

| Aspecto (rúbrica) | Dónde está | Resultado |
|---|---|---|
| Pruebas funcionales HU2 y HU5 (20 %) | `entregables_eval3/Pruebas_Funcionales_HU2_HU5.docx` · `autofix-frontend/tests/` | 6/6 criterios automatizados con Playwright y aprobados |
| Heurísticas de Nielsen (25 %) | `autofix-frontend/src/` (rediseño completo) · tabla más abajo | Las 10 heurísticas aplicadas en todas las vistas |
| Cuestionario SUS (15 %) | `entregables_eval3/Cuestionario_SUS_HU2.docx` · `entregables_eval3/SUS_HU2_Resultados.xlsx` | Pendiente: aplicarlo a 5 personas reales |
| Rendimiento K6, HU5 (25 %) | `performance-tests/` · `entregables_eval3/Rendimiento_HU5_K6.xlsx` | Load, stress y volume sobre `GET /api/v1/reports/r2`, más el antes/después de optimizar el R2 |
| Mantenibilidad SonarQube (15 %) | `autofix-frontend/sonar-project.properties` · sección más abajo | Backend y frontend: deuda 0,0 %, rating A, 0 code smells High/Medium |

## Levantar la aplicación en local

```bash
# Stack completo (PostgreSQL, Keycloak, 3 réplicas del backend y del frontend, Nginx). Ver CLAUDE.md
cd deployment && docker-compose -p autofix up -d          # app: http://localhost:8088, API: http://localhost:8090

# Opcional: frontend en modo desarrollo (las pruebas lo usan con BASE_URL=http://localhost:5173)
cd autofix-frontend && VITE_KEYCLOAK_URL=http://localhost:8088/auth npm run dev
```

Usuarios del realm: `admin` / `admin123` (ADMIN) y `usuario` / `usuario123` (USER).

## 1. Pruebas funcionales (Playwright)

```bash
cd autofix-frontend
npx playwright install chromium     # solo la primera vez
npx playwright test                 # ejecuta los 6 criterios contra http://localhost:8088
npx playwright show-report          # reporte HTML en http://localhost:9323
npx playwright test --ui            # ejecución paso a paso
```

- `tests/auth.setup.ts`: inicia sesión en Keycloak una vez y guarda la sesión.
- `tests/hu2.registro-reparaciones.spec.ts`: CA-01 registro válido, CA-02 datos obligatorios, CA-03 salida y retiro.
- `tests/hu5.reporte-r2.spec.ts`: CA-04 matriz 11 × 5 con cantidad y monto, CA-05 orden y totales, CA-06 rango inválido.
- Cada prueba marca las secciones `// Given`, `// When` y `// Then`. El *Then* contiene los `expect` que deciden si la
  prueba pasa. Los datos de la precondición (*Given*) se crean por la API con patentes y fechas únicas, así que las
  pruebas se pueden repetir.
- Por defecto apuntan al despliegue con Nginx (`http://localhost:8088`); `BASE_URL=http://localhost:5173` las ejecuta
  contra el servidor de desarrollo.

## 2. Usabilidad: heurísticas de Nielsen

El frontend usa un tema propio de MUI: paleta azul marino y naranja, tipografía Inter, bordes, sombras, tablas y
botones personalizados. La estructura es la misma en todas las vistas: barra lateral, barra superior y encabezado
de página.

| # | Heurística | Cómo se cumple |
|---|---|---|
| 1 | Visibilidad del estado del sistema | Menú con la sección activa resaltada, breadcrumbs, *skeletons* de carga, botones «Generando…», notificaciones al guardar, chips de estado de la reparación (En taller, Listo para retiro, Entregado) |
| 2 | Coincidencia con el mundo real | Lenguaje del taller, patentes, montos en pesos chilenos, fechas dd-mm-aaaa, pasos del formulario en el orden de la recepción del vehículo |
| 3 | Control y libertad del usuario | Botón «Cancelar» en cada formulario, breadcrumbs para volver, limpiar búsquedas y filtros, confirmación cancelable antes de eliminar |
| 4 | Consistencia y estándares | `PageHeader`, tablas, botones y diálogos comunes. El naranja siempre marca la acción principal y el rojo, la eliminación |
| 5 | Prevención de errores | Validación antes de enviar (patente, año, kilometraje, orden de las fechas, rango del reporte), reparaciones que no aplican a eléctricos deshabilitadas, bono solo para marcas con convenio, confirmación al eliminar |
| 6 | Reconocer antes que recordar | Buscador de vehículo por patente, precio de cada reparación a la vista, resumen lateral con el monto referencial, menú siempre visible |
| 7 | Flexibilidad y eficiencia | Atajos de teclado (`I`, `V`, `R`, `N` para navegar, `/` para buscar, `Ctrl+Enter` para guardar, `?` para la ayuda), atajos de rango (Este mes, Últimos 3 meses…), hora de ingreso actual por defecto, «Ingresar al taller» desde el vehículo, filtros por estado, paginación, exportar a CSV e imprimir |
| 8 | Diseño estético y minimalista | Una acción principal por vista, información agrupada en tarjetas, mapa de calor en R2/R4 |
| 9 | Ayudar a reconocer y corregir errores | Mensajes junto al campo con el formato esperado y mensajes del servidor en lenguaje simple (sesión expirada, sin permiso, sin conexión) |
| 10 | Ayuda y documentación | Botón «?» con ayuda contextual de cada pantalla y textos de ayuda en los campos |

## 3. Cuestionario SUS (HU2)

1. Imprimir `Cuestionario_SUS_HU2.docx`. La primera página es la guía del evaluador; la segunda es la hoja del
   participante, con la tarea de registrar una reparación y las 10 preguntas.
2. Aplicarlo a 5 o más personas.
3. Traspasar las respuestas (1 a 5) a `SUS_HU2_Resultados.xlsx`. El archivo calcula el puntaje de cada participante,
   el promedio y si cumple la meta de 75 o más.

## 4. Rendimiento (K6), HU5: `GET /api/v1/reports/r2`

Se usa la imagen oficial `grafana/k6`, así que no hace falta instalar k6. Las pruebas van directo al backend
(`http://localhost:8090`, Nginx con 3 réplicas) con un token de Keycloak obtenido en `setup()`. Los datos de prueba
se cargan en el período 2005 (`performance-tests/data/seed-volume.sql`).

```bash
cd performance-tests
scripts/run-load.sh      # load: 1.000 reparaciones; 10, 50, 100, 200, 500 y 1.000 VUs (30 s cada uno)
scripts/run-stress.sh    # stress: rampa 0 → 4.000 VUs (reporte HTML) + escalones hasta el punto de quiebre
scripts/run-volume.sh    # volume: 100, 500, 1.000, 5.000 y 10.000 reparaciones × 10, 50 y 100 VUs
docker exec -i autofix-postgres psql -U postgres -d autofix < data/cleanup.sql   # borra los datos de prueba
```

Cada ejecución deja un JSON en `performance-tests/results/`. `results/antes/` tiene la suite completa sobre el R2
original y `results/` la repetición después de la mejora. El Excel se regenera así:
`python3 scripts/build_excel.py results/antes ../entregables_eval3/Rendimiento_HU5_K6.xlsx results scripts/analysis.json`
(requiere `openpyxl`).

### Resultados y mejora del R2

El 95 % de las respuestas (p95) tarda menos de lo indicado. La columna «Errores» corresponde a la versión original.

| Escenario | Original | Mejorado | Errores (original → mejorado) |
|---|---|---|---|
| Load, 10 usuarios | 708 ms | 20 ms | 0 % → 0 % |
| Load, 500 usuarios | 35,6 s | 43 ms | 12,5 % → 0 % |
| Load, 1.000 usuarios | 30,3 s | 1,1 s | 84,6 % → 2,6 % |
| Volume, 10.000 reparaciones, 100 usuarios | 60 s | 0,19 s | 99 % → 0 % |

- **Antes:** cumplía los umbrales solo con 10 usuarios y no pasaba de unos 15 reportes por segundo. El punto de
  quiebre estaba en 500 usuarios. Causa: por cada reporte cargaba todas las reparaciones y todos los vehículos, y
  hacía una consulta extra por cada reparación (problema N+1).
- **Cambio:** `RepairRepository.sumDetailsByVehicleType` y `sumDetailsByEngineType` agrupan y suman en la base de
  datos con una sola consulta (también acelera el R4). Además se agregó el índice `idx_repairs_entry_date`.
- **Ahora:** cumple hasta 500 usuarios. El nuevo límite, cerca de 1.000 usuarios, lo pone Nginx
  (`worker_connections 1024`, «No file descriptors available»), no el backend.

## 5. Mantenibilidad (SonarQube)

```bash
docker run -d --name sonarqube -p 9000:9000 sonarqube:community      # http://localhost:9000 (admin/admin)
# Backend
cd autofix-backend && ./mvnw clean verify org.sonarsource.scanner.maven:sonar-maven-plugin:sonar -Dsonar.host.url=http://localhost:9000 -Dsonar.token=<token> -Dsonar.projectKey=autofix-backend
# Frontend (usa sonar-project.properties)
docker run --rm --network host -e SONAR_HOST_URL=http://localhost:9000 -e SONAR_TOKEN=<token> -v "$PWD/autofix-frontend:/usr/src" sonarsource/sonar-scanner-cli
```

| Proyecto | Technical Debt Ratio | Maintainability Rating | Code smells High/Medium |
|---|---|---|---|
| Backend (meta ≤ 1,0 %) | 0,0 % (antes 0,2 %) | A | 0 (antes 23) |
| Frontend (meta ≤ 2,0 %) | 0,0 % | A | 0 (antes 4) |

Cada proyecto usa un Quality Gate propio. En la clase 13 se explicó que cada equipo define el suyo. El de SonarQube por
defecto exige 80 % de cobertura en el código nuevo, y el frontend se prueba con Playwright, cuya cobertura SonarQube no
mide. Ambos gates quedan en *Passed*:

- **AutoFix Backend (Evaluación 3):** deuda técnica ≤ 1 %, ratings de mantenibilidad, fiabilidad y seguridad A,
  duplicación ≤ 3 %, sin issues nuevos y cobertura ≥ 80 % (actual: 89,8 %).
- **AutoFix Frontend (Evaluación 3):** las mismas condiciones, con deuda técnica ≤ 2 % y sin condición de cobertura.

Cambios en el backend para llegar a esos valores:
- Inyección por constructor en lugar de `@Autowired` sobre los campos.
- DTOs (`record`) en los `@RequestBody` en lugar de entidades JPA.
- CORS restringido a orígenes configurables (`CORS_ALLOWED_ORIGINS`).
- `Duration` calculada con zona horaria.
- Parser del correo de TopCar sin expresiones regulares con *backtracking*.
