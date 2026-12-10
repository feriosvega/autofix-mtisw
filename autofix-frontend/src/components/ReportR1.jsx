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
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import reportService from "../services/report.service";
import DateRangeForm from "./DateRangeForm";
import PageHeader from "./common/PageHeader";
import EmptyState from "./common/EmptyState";
import LoadingRows from "./common/LoadingRows";
import ReportActions from "./common/ReportActions";
import { LABELS } from "../utils/constants";
import { downloadCsv, errorMessage, formatDate, money } from "../utils/format";

const MONEY_COLUMNS = [
  ["repairsAmount", "Suma reparaciones"], ["mileageSurcharge", "Rec. km"], ["ageSurcharge", "Rec. antigüedad"],
  ["lateSurcharge", "Rec. retraso"], ["repairsCountDiscount", "Desc. N° rep."], ["dayDiscount", "Desc. día"],
  ["bonusDiscount", "Desc. bono"], ["subtotal", "Subtotal"], ["iva", "IVA"], ["totalAmount", "Total"],
];
const INFO_COLUMNS = ["Patente", "Marca", "Modelo", "Tipo", "Motor", "Año", "Km", "Ingreso", "N° rep."];

// HU4 - R1: vehículos del rango con todos los valores de la fórmula y totales al final
const ReportR1 = () => {
  const [report, setReport] = useState(null);
  const [range, setRange] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = (from, to) => {
    setReport(null);
    setError("");
    if (!from) return;
    setLoading(true);
    reportService
      .get("r1", from, to)
      .then((r) => { setReport(r.data); setRange([from, to]); })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  };

  const exportCsv = () => {
    const rows = report.rows.map((r) => [r.plate, r.brand, r.model, LABELS[r.vehicleType], LABELS[r.engineType], r.manufactureYear,
      r.mileage, r.entryDate, r.repairsCount, ...MONEY_COLUMNS.map(([k]) => r[k])]);
    rows.push(["TOTAL", "", "", "", "", "", "", "", report.totals.repairsCount, ...MONEY_COLUMNS.map(([k]) => report.totals[k])]);
    downloadCsv(`reporte_r1_${range[0]}_${range[1]}.csv`, [...INFO_COLUMNS, ...MONEY_COLUMNS.map(([, h]) => h)], rows);
  };

  return (
    <>
      <PageHeader title="R1 · Costos por vehículo" crumbs={[{ label: "Reportes" }, { label: "R1" }]}
                  subtitle="Vehículos reparados en el período con todos los valores de la fórmula del costo total."
                  actions={<ReportActions onExport={exportCsv} disabled={!report} />} />
      <Card sx={{ mb: 2.5 }}><CardContent><DateRangeForm onSearch={search} loading={loading} /></CardContent></Card>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Card>
        {loading && <LoadingRows />}
        {!loading && !report && (
          <EmptyState icon={<ReceiptLongRoundedIcon />} title="Seleccione un rango de fechas" description="Elija las fechas y presione «Generar reporte»." />
        )}
        {report && report.rows.length === 0 && (
          <EmptyState icon={<ReceiptLongRoundedIcon />} title="Sin reparaciones en el período" description="Pruebe con un rango de fechas más amplio." />
        )}
        {report && report.rows.length > 0 && (
          <>
            <Box sx={{ px: 2.5, pt: 2 }}>
              <Typography variant="subtitle1">Período: {formatDate(range[0])} al {formatDate(range[1])}</Typography>
            </Box>
            <TableContainer sx={{ mt: 1.5 }}>
              <Table size="small" aria-label="Reporte R1" sx={{ "& td, & th": { whiteSpace: "nowrap" } }}>
                <TableHead>
                  <TableRow>
                    {INFO_COLUMNS.map((h) => <TableCell key={h}>{h}</TableCell>)}
                    {MONEY_COLUMNS.map(([, h]) => <TableCell key={h} align="right">{h}</TableCell>)}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {report.rows.map((r) => (
                    <TableRow key={r.repairId} hover>
                      <TableCell sx={{ fontWeight: 700, fontFamily: "monospace" }}>{r.plate}</TableCell>
                      <TableCell>{r.brand}</TableCell>
                      <TableCell>{r.model}</TableCell>
                      <TableCell>{LABELS[r.vehicleType]}</TableCell>
                      <TableCell>{LABELS[r.engineType]}</TableCell>
                      <TableCell>{r.manufactureYear}</TableCell>
                      <TableCell>{r.mileage.toLocaleString("es-CL")}</TableCell>
                      <TableCell>{formatDate(r.entryDate)}</TableCell>
                      <TableCell align="center">{r.repairsCount}</TableCell>
                      {MONEY_COLUMNS.map(([k]) => <TableCell key={k} align="right" sx={{ fontWeight: k === "totalAmount" ? 700 : 400 }}>{money(r[k])}</TableCell>)}
                    </TableRow>
                  ))}
                  <TableRow sx={{ "& td": { fontWeight: 800, borderTop: "2px solid", borderColor: "text.primary" } }}>
                    <TableCell colSpan={8}>Total ({report.rows.length} vehículos)</TableCell>
                    <TableCell align="center">{report.totals.repairsCount}</TableCell>
                    {MONEY_COLUMNS.map(([k]) => <TableCell key={k} align="right">{money(report.totals[k])}</TableCell>)}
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

export default ReportR1;
