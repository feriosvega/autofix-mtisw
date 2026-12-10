import { useState } from "react";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import { DATE_PRESETS, firstDayOfMonth, today } from "../utils/format";

// Rango de fechas común a R1..R4, con atajos frecuentes y validación antes de consultar
export default function DateRangeForm({ onSearch, loading }) {
  const [from, setFrom] = useState(firstDayOfMonth());
  const [to, setTo] = useState(today());
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!from || !to) {
      setError("Indique ambas fechas del rango.");
      return;
    }
    if (from > to) {
      setError("La fecha «Desde» no puede ser posterior a la fecha «Hasta».");
      onSearch(null, null);
      return;
    }
    setError("");
    onSearch(from, to);
  };

  const applyPreset = (preset) => {
    const [f, t] = preset.range();
    setFrom(f);
    setTo(t);
    setError("");
  };

  return (
    <Stack component="form" noValidate onSubmit={submit} spacing={2} className="no-print">
      <Grid container spacing={2} alignItems="flex-start">
        <Grid item xs={12} sm={4} md={3}>
          <TextField type="date" label="Desde" InputLabelProps={{ shrink: true }} value={from} error={Boolean(error)}
                     onChange={(e) => { setFrom(e.target.value); setError(""); }} />
        </Grid>
        <Grid item xs={12} sm={4} md={3}>
          <TextField type="date" label="Hasta" InputLabelProps={{ shrink: true }} value={to} error={Boolean(error)}
                     onChange={(e) => { setTo(e.target.value); setError(""); }} />
        </Grid>
        <Grid item xs={12} sm={4} md={3}>
          <Button type="submit" variant="contained" size="large" startIcon={<InsightsRoundedIcon />} disabled={loading} sx={{ height: 56 }} fullWidth>
            {loading ? "Generando…" : "Generar reporte"}
          </Button>
        </Grid>
      </Grid>
      {error && <Typography color="error" variant="body2" role="alert" fontWeight={600}>{error}</Typography>}
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        <Typography variant="body2" color="text.secondary">Atajos:</Typography>
        {DATE_PRESETS.map((p) => <Chip key={p.key} label={p.label} variant="outlined" onClick={() => applyPreset(p)} />)}
      </Stack>
    </Stack>
  );
}
