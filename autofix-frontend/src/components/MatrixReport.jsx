import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import TableChartRoundedIcon from "@mui/icons-material/TableChartRounded";
import reportService from "../services/report.service";
import DateRangeForm from "./DateRangeForm";
import PageHeader from "./common/PageHeader";
import EmptyState from "./common/EmptyState";
import LoadingRows from "./common/LoadingRows";
import ReportActions from "./common/ReportActions";
import { LABELS } from "../utils/constants";
import { downloadCsv, errorMessage, formatDate, money } from "../utils/format";
import { BRAND } from "../theme/theme";

const CONFIG = {
  r2: {
    title: "R2 · Reparaciones por tipo de vehículo",
    crumb: "R2",
    column: "tipo de vehículo",
    subtitle: "Para cada una de las 11 reparaciones: número de vehículos reparados y monto total por tipo de vehículo, ordenado de mayor a menor monto.",
  },
  r4: {
    title: "R4 · Reparaciones por tipo de motor",
    crumb: "R4",
    column: "tipo de motor",
    subtitle: "Para cada una de las 11 reparaciones: número de vehículos reparados y monto total por tipo de motor, ordenado de mayor a menor monto.",
  },
};

// Cada celda muestra N° de vehículos y monto. El fondo se intensifica según el monto (lectura rápida)
const Cell = ({ cell, max, total }) => {
  const intensity = max > 0 ? cell.amount / max : 0;
  return (
    <TableCell align="center" sx={{
      fontWeight: total ? 700 : 500,
      backgroundColor: total ? alpha(BRAND.blue, 0.06) : alpha(BRAND.orange, 0.04 + intensity * 0.3),
    }}>
      <Typography variant="body2" fontWeight={700}>{cell.count} veh.</Typography>
      <Typography variant="caption" color="text.secondary">{money(cell.amount)}</Typography>
    </TableCell>
  );
};

// HU5 (R2) y HU7 (R4): misma estructura de matriz, distinta columna (tipo de vehículo / tipo de motor)
const MatrixReport = ({ report }) => {
  const config = CONFIG[report];
  const [data, setData] = useState(null);
  const [range, setRange] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = (from, to) => {
    setData(null);
    setError("");
    if (!from) return;
    setLoading(true);
    reportService
      .get(report, from, to)
      .then((r) => {
        setData(r.data);
        setRange([from, to]);
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  };

  const exportCsv = () => {
    const header = ["Reparación", ...data.columns.flatMap((c) => [`${LABELS[c]} (veh.)`, `${LABELS[c]} ($)`]), "Total (veh.)", "Total ($)"];
    const rows = data.rows.map((r) => [`${r.repairType}. ${r.repairName}`, ...data.columns.flatMap((c) => [r.cells[c].count, r.cells[c].amount]), r.total.count, r.total.amount]);
    rows.push(["TOTAL", ...data.columns.flatMap((c) => [data.columnTotals[c].count, data.columnTotals[c].amount]), data.grandTotal.count, data.grandTotal.amount]);
    downloadCsv(`reporte_${report}_${range[0]}_${range[1]}.csv`, header, rows);
  };

  const max = data ? Math.max(...data.rows.flatMap((r) => data.columns.map((c) => r.cells[c].amount))) : 0;

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle} crumbs={[{ label: "Reportes" }, { label: config.crumb }]}
                  actions={<ReportActions onExport={exportCsv} disabled={!data} />} />
      <Card sx={{ mb: 2.5 }}>
        <CardContent><DateRangeForm onSearch={search} loading={loading} /></CardContent>
      </Card>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Card>
        {loading && <LoadingRows />}
        {!loading && !data && (
          <EmptyState icon={<TableChartRoundedIcon />} title="Seleccione un rango de fechas"
                      description="Elija las fechas y presione «Generar reporte». Se consideran las reparaciones según su fecha de ingreso al taller." />
        )}
        {data && (
          <>
            <Box sx={{ px: 2.5, pt: 2 }}>
              <Typography variant="subtitle1">Período: {formatDate(range[0])} al {formatDate(range[1])}</Typography>
              <Typography variant="body2" color="text.secondary">
                {data.grandTotal.count} reparaciones · {money(data.grandTotal.amount)} · columnas por {config.column}
              </Typography>
            </Box>
            <TableContainer sx={{ mt: 1.5 }}>
              <Table size="small" aria-label={`Reporte ${config.crumb}`} sx={{ "& td, & th": { whiteSpace: "nowrap", py: 1.1 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Reparación</TableCell>
                    {data.columns.map((c) => <TableCell key={c} align="center">{LABELS[c]}</TableCell>)}
                    <TableCell align="center">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.rows.map((row) => (
                    <TableRow key={row.repairType} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{row.repairType}. {row.repairName}</TableCell>
                      {data.columns.map((c) => <Cell key={c} cell={row.cells[c]} max={max} />)}
                      <Cell cell={row.total} total />
                    </TableRow>
                  ))}
                  <TableRow sx={{ "& td": { borderTop: `2px solid ${BRAND.navy}` } }}>
                    <TableCell sx={{ fontWeight: 800 }}>Total</TableCell>
                    {data.columns.map((c) => <Cell key={c} cell={data.columnTotals[c]} total />)}
                    <Cell cell={data.grandTotal} total />
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Card>
    </>
  );
};

export default MatrixReport;
