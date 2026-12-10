import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import KeyRoundedIcon from "@mui/icons-material/KeyRounded";
import repairService from "../services/repair.service";
import vehicleService from "../services/vehicle.service";
import PageHeader from "./common/PageHeader";
import LoadingRows from "./common/LoadingRows";
import RepairStatusChip from "./common/RepairStatusChip";
import { useNotify } from "./common/NotificationProvider";
import { LABELS, REPAIR_NAMES } from "../utils/constants";
import { dateTime, errorMessage, money } from "../utils/format";

const Line = ({ label, value, sign, strong }) => {
  let color = "text.primary";
  if (sign === "+") color = "error.main";
  if (sign === "-") color = "success.main";
  return (
    <Stack direction="row" justifyContent="space-between" sx={{ py: 0.9 }}>
      <Typography fontWeight={strong ? 700 : 400} color={strong ? "text.primary" : "text.secondary"}>{label}</Typography>
      <Typography fontWeight={strong ? 700 : 600} color={color}>{sign && value > 0 ? `${sign} ` : ""}{money(value)}</Typography>
    </Stack>
  );
};

const Milestone = ({ icon, label, value }) => (
  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 1 }}>
    <Box sx={(t) => ({ width: 34, height: 34, borderRadius: "50%", display: "grid", placeItems: "center",
                       color: value ? "primary.main" : "text.disabled",
                       backgroundColor: value ? alpha(t.palette.primary.main, 0.1) : t.palette.action.hover })}>
      {icon}
    </Box>
    <Box>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography fontWeight={600}>{value || "Pendiente"}</Typography>
    </Box>
  </Stack>
);

// HU3: desglose del costo total = [Suma(Reparaciones) + Recargos - Descuentos] + IVA
const RepairDetail = () => {
  const { id } = useParams();
  const [repair, setRepair] = useState(null);
  const [vehicle, setVehicle] = useState(null);
  const [error, setError] = useState("");
  const notify = useNotify();

  useEffect(() => {
    repairService
      .get(id)
      .then((r) => {
        setRepair(r.data);
        return vehicleService.get(r.data.vehicleId);
      })
      .then((v) => setVehicle(v.data))
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  const recalculate = () => {
    repairService
      .calculate(id)
      .then((r) => {
        setRepair(r.data);
        notify(`Costo recalculado: ${money(r.data.totalAmount)}`);
      })
      .catch((e) => setError(errorMessage(e)));
  };

  const crumbs = [{ label: "Reparaciones", to: "/repairs" }, { label: "Detalle" }];
  if (error) return (<><PageHeader title="Detalle de reparación" crumbs={crumbs} /><Alert severity="error">{error}</Alert></>);
  if (!repair || !vehicle) return (<><PageHeader title="Detalle de reparación" crumbs={crumbs} /><Card><LoadingRows /></Card></>);

  return (
    <>
      <PageHeader title={`Reparación ${vehicle.plate}`} crumbs={crumbs}
                  subtitle={`${vehicle.brand} ${vehicle.model} · ${LABELS[vehicle.vehicleType]} · motor ${LABELS[vehicle.engineType]} · ${vehicle.manufactureYear}`}
                  actions={<>
                    <Button variant="outlined" startIcon={<CalculateRoundedIcon />} onClick={recalculate}>Recalcular</Button>
                    <Button variant="contained" startIcon={<EditRoundedIcon />} component={RouterLink} to={`/repairs/${repair.id}/edit`}>Editar</Button>
                  </>} />
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Card sx={{ mb: 2.5 }}>
            <CardHeader title="Historial" action={<RepairStatusChip repair={repair} />} />
            <CardContent>
              <Milestone icon={<LoginRoundedIcon fontSize="small" />} label="Ingreso al taller" value={dateTime(repair.entryDate, repair.entryTime)} />
              <Milestone icon={<TaskAltRoundedIcon fontSize="small" />} label="Salida del taller" value={dateTime(repair.exitDate, repair.exitTime)} />
              <Milestone icon={<KeyRoundedIcon fontSize="small" />} label="Retiro del cliente" value={dateTime(repair.pickupDate, repair.pickupTime)} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Kilometraje al ingreso: <b>{repair.mileage.toLocaleString("es-CL")} km</b>
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardHeader title="Reparaciones realizadas" subheader={`${repair.details.length} reparación(es)`} />
            <CardContent>
              {repair.details.map((d) => (
                <Stack key={d.id} direction="row" justifyContent="space-between" spacing={2} sx={{ py: 0.75 }}>
                  <Typography variant="body2">{d.repairType}. {REPAIR_NAMES[d.repairType]}</Typography>
                  <Typography variant="body2" fontWeight={600}>{money(d.price)}</Typography>
                </Stack>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card>
            <CardHeader title="Cálculo del costo total" subheader="[Suma de reparaciones + Recargos − Descuentos] + IVA" />
            <CardContent>
              <Line label="Suma de reparaciones" value={repair.repairsAmount} strong />
              <Divider sx={{ my: 1 }} />
              <Line label="Recargo por kilometraje" value={repair.mileageSurcharge} sign="+" />
              <Line label="Recargo por antigüedad" value={repair.ageSurcharge} sign="+" />
              <Line label="Recargo por retraso en la recogida" value={repair.lateSurcharge} sign="+" />
              <Line label="Descuento por N° de reparaciones (12 meses)" value={repair.repairsCountDiscount} sign="-" />
              <Line label="Descuento por día de atención" value={repair.dayDiscount} sign="-" />
              <Line label="Descuento por bono TopCar" value={repair.bonusDiscount} sign="-" />
              <Divider sx={{ my: 1 }} />
              <Line label="Subtotal" value={repair.subtotal} strong />
              <Line label="IVA (19%)" value={repair.iva} />
              <Box sx={(t) => ({ mt: 2, p: 2.5, borderRadius: 3, backgroundColor: alpha(t.palette.primary.main, 0.07),
                                  display: "flex", justifyContent: "space-between", alignItems: "center" })}>
                <Typography variant="h6">Costo total</Typography>
                <Typography variant="h4" component="p" color="primary" aria-label="Costo total">{money(repair.totalAmount)}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
};

export default RepairDetail;
