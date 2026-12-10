import { sleep } from "k6";
import { getReportR2, login, summaryRow } from "./lib/common.js";

// VOLUME TESTING (HU5 - reporte R2): la BD se carga con distintos volúmenes de reparaciones
// (100, 500, 1.000, 5.000 y 10.000 en el período consultado) y para cada volumen se consulta el reporte
// con distinto número de usuarios simultáneos (10, 50 y 100). Ver scripts/run-volume.sh
//   k6 run -e VOLUME=5000 -e VUS=50 k6/r2-volume-test.js
const VUS = Number(__ENV.VUS || 10);
const VOLUME = Number(__ENV.VOLUME || 0);

export const options = {
  scenarios: {
    volume: { executor: "constant-vus", vus: VUS, duration: __ENV.DURATION || "30s", gracefulStop: "60s" },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<2000"],
  },
  summaryTrendStats: ["avg", "min", "med", "p(90)", "p(95)", "p(99)", "max"],
};

export function setup() {
  return login();
}

export default function (data) {
  getReportR2(data.token);
  sleep(1);
}

export function handleSummary(data) {
  return { [`results/volume-${VOLUME}-${VUS}vus.json`]: summaryRow(data, { test: "volume", vus: VUS, volume: VOLUME }) };
}
