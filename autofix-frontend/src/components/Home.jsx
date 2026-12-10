import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useKeycloak } from "@react-keycloak/web";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import { alpha } from "@mui/material/styles";
import DirectionsCarFilledRoundedIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import BuildCircleRoundedIcon from "@mui/icons-material/BuildCircleRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import vehicleService from "../services/vehicle.service";
import repairService from "../services/repair.service";
import RepairStatusChip from "./common/RepairStatusChip";
import EmptyState from "./common/EmptyState";
import { repairStatus } from "../utils/constants";
import { errorMessage, firstDayOfMonth, formatDate, money } from "../utils/format";
import { BRAND } from "../theme/theme";

const KpiCard = ({ icon, label, value, hint, color }) => (
  <Card sx={{ height: "100%" }}>
    <CardContent>
      <Stack direction="row" spacing={2} alignItems="center">
        <Box sx={{ width: 48, height: 48, borderRadius: 3, display: "grid", placeItems: "center", color, backgroundColor: alpha(color, 0.12) }}>
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" fontWeight={600}>{label}</Typography>
          {value === null ? <Skeleton width={90} height={36} /> : <Typography variant="h5" component="p">{value}</Typography>}
        </Box>
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>{hint}</Typography>
    </CardContent>
  </Card>
);

const Home = ({ roles }) => {
  const { keycloak } = useKeycloak();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState(null);
  const [repairs, setRepairs] = useState(null);
  const [error, setError] = useState("");
  const isAdmin = roles.includes("ADMIN");

  useEffect(() => {
    Promise.all([vehicleService.getAll(), repairService.getAll()])
      .then(([v, r]) => {
        setVehicles(v.data);
        setRepairs(r.data);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const plates = Object.fromEntries((vehicles || []).map((v) => [v.id, v.plate]));
  const monthStart = firstDayOfMonth();
  const inWorkshop = repairs?.filter((r) => repairStatus(r).key !== "delivered").length ?? null;
  const thisMonth = repairs?.filter((r) => r.entryDate >= monthStart) ?? null;
  const billed = thisMonth ? money(thisMonth.reduce((sum, r) => sum + r.totalAmount, 0)) : null;
  const recent = [...(repairs || [])].sort((a, b) => (a.entryDate < b.entryDate ? 1 : -1)).slice(0, 6);
  const name = keycloak.tokenParsed?.given_name || keycloak.tokenParsed?.preferred_username;

  return (
    <>
      <Card sx={{
        mb: 3, color: "#FFFFFF", border: 0, overflow: "hidden",
        background: `linear-gradient(120deg, ${BRAND.navy} 0%, ${BRAND.navyLight} 60%, #2D4A8A 100%)`,
      }}>
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Typography variant="overline" sx={{ color: alpha("#FFFFFF", 0.7) }}>Panel de control</Typography>
          <Typography variant="h4" component="h1" sx={{ mb: 1 }}>Hola, {name}</Typography>
          <Typography sx={{ color: alpha("#FFFFFF", 0.78), maxWidth: 620, mb: 3 }}>
            Registre los vehículos que llegan al taller, sus reparaciones y obtenga el costo total con recargos,
            descuentos e IVA calculados automáticamente.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button variant="contained" color="secondary" startIcon={<AddRoundedIcon />} component={RouterLink} to="/repairs/new">
              Registrar reparación
            </Button>
            <Button variant="outlined" startIcon={<DirectionsCarFilledRoundedIcon />} component={RouterLink} to="/vehicles/new"
                    sx={{ color: "#FFFFFF", borderColor: alpha("#FFFFFF", 0.4), "&:hover": { borderColor: "#FFFFFF", backgroundColor: alpha("#FFFFFF", 0.08) } }}>
              Registrar vehículo
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard icon={<DirectionsCarFilledRoundedIcon />} color={BRAND.blue} label="Vehículos registrados"
                   value={vehicles?.length ?? null} hint="Total de vehículos atendidos por la red" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard icon={<BuildCircleRoundedIcon />} color={BRAND.orange} label="Vehículos en taller"
                   value={inWorkshop} hint="En reparación o listos para retiro" />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard icon={<EventAvailableRoundedIcon />} color="#13955B" label="Ingresos del mes"
                   value={thisMonth?.length ?? null} hint={`Desde el ${formatDate(monthStart)}`} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard icon={<PaidRoundedIcon />} color="#7B4CE0" label="Facturado en el mes"
                   value={billed} hint="Suma del costo total (IVA incluido)" />
        </Grid>
      </Grid>

      <Card>
        <CardHeader title="Últimos ingresos al taller" subheader="Las 6 reparaciones más recientes"
                    action={<Button endIcon={<ArrowForwardRoundedIcon />} component={RouterLink} to="/repairs">Ver historial</Button>} />
        <CardContent>
          {repairs && recent.length === 0 && (
            <EmptyState icon={<BuildCircleRoundedIcon />} title="Aún no hay reparaciones registradas"
                        description="Cuando registre la primera reparación aparecerá aquí."
                        action={<Button variant="contained" component={RouterLink} to="/repairs/new">Registrar reparación</Button>} />
          )}
          {recent.length > 0 && (
            <Table size="small" aria-label="Últimos ingresos">
              <TableBody>
                {recent.map((r) => (
                  <TableRow key={r.id} hover sx={{ cursor: "pointer" }} onClick={() => navigate(`/repairs/${r.id}`)}>
                    <TableCell sx={{ fontWeight: 700 }}>{plates[r.vehicleId]}</TableCell>
                    <TableCell>{formatDate(r.entryDate)}</TableCell>
                    <TableCell>{r.details.length} reparación(es)</TableCell>
                    <TableCell><RepairStatusChip repair={r} /></TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{money(r.totalAmount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {!isAdmin && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Su perfil de operador permite gestionar vehículos, reparaciones y el reporte R1. Los reportes R2 a R4 y los
          bonos son administrados por un administrador.
        </Typography>
      )}
    </>
  );
};

export default Home;
