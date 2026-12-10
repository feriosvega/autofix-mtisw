#!/usr/bin/env bash
# Stress testing: (1) rampa continua 0 -> 4.000 VUs con reporte HTML de k6, y
# (2) escalones de carga constante para el cuadro comparativo, hasta encontrar el punto de quiebre
source "$(dirname "$0")/common.sh"
seed "${BASE_VOLUME:-1000}"
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=results/stress-ramp-report.html \
  k6run -e VOLUME="${BASE_VOLUME:-1000}" k6/r2-stress-test.js || true
sleep 20
for vus in ${STRESS_LEVELS:-250 500 1000 1500 2000 3000 4000 5000}; do
  echo "== Stress step: ${vus} VUs"
  k6run -e STEP=1 -e VUS="$vus" -e VOLUME="${BASE_VOLUME:-1000}" k6/r2-stress-test.js || true
  sleep 20
done
