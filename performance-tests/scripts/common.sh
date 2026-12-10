#!/usr/bin/env bash
# Funciones comunes: k6 se ejecuta con la imagen oficial grafana/k6 (no requiere instalación)
# y los datos se cargan en el contenedor de PostgreSQL del despliegue local.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
PG_CONTAINER="${PG_CONTAINER:-autofix-postgres}"

k6run() {
  docker run --rm --network host -u "$(id -u):$(id -g)" -v "$PWD:/work" -w /work \
    -e K6_WEB_DASHBOARD="${K6_WEB_DASHBOARD:-false}" -e K6_WEB_DASHBOARD_EXPORT="${K6_WEB_DASHBOARD_EXPORT:-}" \
    grafana/k6:latest run --quiet "$@"
}

seed() {
  docker exec -i "$PG_CONTAINER" psql -q -U postgres -d autofix -v n="$1" -f - < data/seed-volume.sql | tail -3
}
