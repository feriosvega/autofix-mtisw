import { useState } from "react";
import Alert from "@mui/material/Alert";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import LinearProgress from "@mui/material/LinearProgress";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import reportService from "../services/report.service";
import DateRangeForm from "./DateRangeForm";
import PageHeader from "./common/PageHeader";
import EmptyState from "./common/EmptyState";
import LoadingRows from "./common/LoadingRows";
import ReportActions from "./common/ReportActions";
import { LABELS } from "../utils/constants";
import { downloadCsv, errorMessage } from "../utils/format";

const hours = (h) => `${h.toLocaleString("es-CL")} h`;
const HEADERS = ["Tipo de vehículo", "N° reparaciones", "Promedio", "Desv. estándar", "Mínimo", "Máximo", "Percentil 90"];

// HU6 - R3: tiempo de reparación (ingreso -> salida de la reparación) por tipo de vehículo
const ReportR3 = () => {
  const [rows, setRows] = useState(null);
  const [range, setRange] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = (from, to) => {
    setRows(null);
    setError("");
    if (!from) return;
    setLoading(true);
    reportService
      .get("r3", from, to)
      .then((r) => { setRows(r.data); setRange([from, to]); })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  };

  const exportCsv = () => downloadCsv(`reporte_r3_${range[0]}_${range[1]}.csv`, HEADERS,
    rows.map((r) => [LABELS[r.vehicleType], r.repairsCount, r.averageHours, r.standardDeviationHours, r.minHours, r.maxHours, r.percentile90Hours]));

  const maxAvg = rows ? Math.max(1, ...rows.map((r) => r.averageHours)) : 1;

  return (
    <>
      <PageHeader title="R3 · Tiempos de reparación" crumbs={[{ label: "Reportes" }, { label: "R3" }]}
                  subtitle="Horas entre el ingreso al taller y la salida de la reparación, por tipo de vehículo."
                  actions={<ReportActions onExport={exportCsv} disabled={!rows} />} />
      <Card sx={{ mb: 2.5 }}><CardContent><DateRangeForm onSearch={search} loading={loading} /></CardContent></Card>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Card>
        {loading && <LoadingRows />}
        {!loading && !rows && (
          <EmptyState icon={<TimerRoundedIcon />} title="Seleccione un rango de fechas" description="Elija las fechas y presione «Generar reporte»." />
        )}
        {rows && (
          <TableContainer>
            <Table aria-label="Reporte R3">
              <TableHead>
                <TableRow>{HEADERS.map((h) => <TableCell key={h}>{h}</TableCell>)}</TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.vehicleType} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{LABELS[r.vehicleType]}</TableCell>
                    <TableCell>{r.repairsCount}</TableCell>
                    <TableCell sx={{ minWidth: 160 }}>
                      {hours(r.averageHours)}
                      <LinearProgress variant="determinate" value={(r.averageHours / maxAvg) * 100} sx={{ mt: 0.5, height: 6, borderRadius: 3 }} />
                    </TableCell>
                    <TableCell>{hours(r.standardDeviationHours)}</TableCell>
                    <TableCell>{hours(r.minHours)}</TableCell>
                    <TableCell>{hours(r.maxHours)}</TableCell>
                    <TableCell>{hours(r.percentile90Hours)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </>
  );
};

export default ReportR3;
