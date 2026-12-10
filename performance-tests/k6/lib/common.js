import http from "k6/http";
import { check } from "k6";

// Endpoint de la HU5 (reporte R2) expuesto por el balanceador Nginx del backend (3 réplicas)
export const BASE_URL = __ENV.BASE_URL || "http://localhost:8090";
const TOKEN_URL = __ENV.TOKEN_URL || "http://localhost:8088/auth/realms/autofix-realm/protocol/openid-connect/token";

// Rango del reporte: período 2005, donde se cargan los datos de prueba (ver data/seed-volume.sql)
export const FROM = __ENV.FROM || "2005-01-01";
export const TO = __ENV.TO || "2005-12-31";

// El endpoint exige rol ADMIN: se obtiene un token de Keycloak una sola vez (setup) y se comparte entre los VUs
export function login() {
  const res = http.post(TOKEN_URL, {
    grant_type: "password",
    client_id: "autofix-frontend",
    username: __ENV.K6_USER || "admin",
    password: __ENV.K6_PASSWORD || "admin123",
  });
  if (res.status !== 200) {
    throw new Error(`No se pudo obtener el token (${res.status})`);
  }
  return { token: res.json("access_token") };
}

export function getReportR2(token) {
  const res = http.get(`${BASE_URL}/api/v1/reports/r2?from=${FROM}&to=${TO}`, {
    headers: { Authorization: `Bearer ${token}` },
    tags: { name: "GET /api/v1/reports/r2" },
    timeout: "60s",
  });
  check(res, {
    "status is 200": (r) => r.status === 200,
    "report has 11 rows": (r) => r.status === 200 && r.json("rows").length === 11,
  });
  return res;
}

// Resumen compacto en JSON (una fila del cuadro comparativo en Excel)
export function summaryRow(data, extra) {
  const m = data.metrics;
  const d = m.http_req_duration.values;
  return JSON.stringify({
    ...extra,
    requests: m.http_reqs.values.count,
    rps: Number(m.http_reqs.values.rate.toFixed(2)),
    avg_ms: Number(d.avg.toFixed(1)),
    min_ms: Number(d.min.toFixed(1)),
    med_ms: Number(d.med.toFixed(1)),
    p90_ms: Number(d["p(90)"].toFixed(1)),
    p95_ms: Number(d["p(95)"].toFixed(1)),
    p99_ms: Number(d["p(99)"].toFixed(1)),
    max_ms: Number(d.max.toFixed(1)),
    error_rate: Number(m.http_req_failed.values.rate.toFixed(4)),
    checks_rate: Number(m.checks.values.rate.toFixed(4)),
    vus_max: m.vus_max.values.max,
    data_received_mb: Number((m.data_received.values.count / 1048576).toFixed(2)),
  }, null, 2);
}
