import { sleep } from "k6";
import { getReportR2, login, summaryRow } from "./lib/common.js";

// LOAD TESTING (HU5 - reporte R2): carga constante de N usuarios concurrentes durante un tiempo fijo.
// Se ejecuta una vez por escenario: VUS=10, 50, 100, 200, 500, 1000 (ver scripts/run-load.sh)
//   k6 run -e VUS=100 -e DURATION=30s k6/r2-load-test.js
const VUS = Number(__ENV.VUS || 10);
const DURATION = __ENV.DURATION || "30s";

export const options = {
  scenarios: {
    load: { executor: "constant-vus", vus: VUS, duration: DURATION, gracefulStop: "30s" },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],     // menos de 1% de errores
    http_req_duration: ["p(95)<500"],   // 95% de las respuestas bajo 500 ms
  },
  summaryTrendStats: ["avg", "min", "med", "p(90)", "p(95)", "p(99)", "max"],
};

export function setup() {
  return login();
}

export default function (data) {
  getReportR2(data.token);
  sleep(1); // tiempo de "pensar" del usuario entre consultas
}

export function handleSummary(data) {
  const name = __ENV.RESULT || `load-${VUS}vus`;
  return { [`results/${name}.json`]: summaryRow(data, { test: "load", vus: VUS, duration: DURATION, volume: Number(__ENV.VOLUME || 0) }) };
}
