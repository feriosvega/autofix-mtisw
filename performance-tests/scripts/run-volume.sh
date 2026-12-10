#!/usr/bin/env bash
# Volume testing: para cada volumen de reparaciones en la BD, consultas con 10, 50 y 100 usuarios simultáneos
source "$(dirname "$0")/common.sh"
for volume in ${VOLUMES:-100 500 1000 5000 10000}; do
  echo "== Volumen: ${volume} reparaciones"
  seed "$volume"
  for vus in ${VOLUME_VUS:-10 50 100}; do
    echo "   -> ${vus} VUs"
    k6run -e VOLUME="$volume" -e VUS="$vus" -e DURATION="${DURATION:-30s}" k6/r2-volume-test.js || true
    sleep 10
  done
done
