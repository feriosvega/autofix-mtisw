import { sleep } from "k6";
import { getReportR2, login, summaryRow } from "./lib/common.js";

// STRESS TESTING (HU5 - reporte R2): se aumenta la carga por etapas, más allá de la capacidad normal,
// hasta que el sistema falla (errores o tiempos de respuesta inaceptables) para encontrar el punto de quiebre.
//   K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=results/stress-report.html k6 run k6/r2-stress-test.js
// Variante por escalones (una ejecución por nivel, para el cuadro comparativo): -e VUS=2000 -e STEP=1
const STEP = __ENV.STEP === "1";
const VUS = Number(__ENV.VUS || 0);

export const options = {
  scenarios: STEP
    ? { stress: { executor: "constant-vus", vus: VUS, duration: __ENV.DURATION || "30s", gracefulStop: "30s" } }
    : {
        stress: {
          executor: "ramping-vus",
          startVUs: 0,
          gracefulRampDown: "30s",
          stages: [
            { duration: "30s", target: 100 },
            { duration: "30s", target: 250 },
            { duration: "30s", target: 500 },
            { duration: "30s", target: 1000 },
            { duration: "30s", target: 1500 },
            { duration: "30s", target: 2000 },
            { duration: "30s", target: 3000 },
            { duration: "30s", target: 4000 },
            { duration: "30s", target: 0 },
          ],
        },
      },
  thresholds: {
    http_req_failed: ["rate<0.05"],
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
  const name = __ENV.RESULT || (STEP ? `stress-${VUS}vus` : "stress-ramp");
  return { [`results/${name}.json`]: summaryRow(data, { test: "stress", vus: STEP ? VUS : "ramp 0-4000", volume: Number(__ENV.VOLUME || 0) }) };
}
