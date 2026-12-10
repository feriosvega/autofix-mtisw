#!/usr/bin/env bash
# Load testing: base de 1.000 reparaciones en el período y cargas de 10 a 1.000 usuarios concurrentes
source "$(dirname "$0")/common.sh"
seed "${BASE_VOLUME:-1000}"
echo "== Calentamiento de la JVM (resultado descartado)"
k6run -e VUS=20 -e DURATION=20s -e RESULT=warmup k6/r2-load-test.js || true
rm -f results/warmup.json
sleep 5
for vus in ${LOAD_LEVELS:-10 50 100 200 500 1000}; do
  echo "== Load test: ${vus} VUs"
  k6run -e VUS="$vus" -e DURATION="${DURATION:-30s}" -e VOLUME="${BASE_VOLUME:-1000}" k6/r2-load-test.js || true
  sleep 10
done
