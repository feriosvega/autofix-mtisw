import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Checkbox from "@mui/material/Checkbox";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import repairService from "../services/repair.service";
import vehicleService from "../services/vehicle.service";
import PageHeader from "./common/PageHeader";
import { useNotify } from "./common/NotificationProvider";
import { validateRepair } from "./repairValidation";
import { BONUS_BRANDS, LABELS, NOT_FOR_ELECTRIC, REPAIR_NAMES, REPAIR_PRICES } from "../utils/constants";
import { currentTime, errorMessage, money, time, today } from "../utils/format";
import Kbd from "./common/Kbd";

const EMPTY = {
  vehicleId: "", entryDate: today(), entryTime: "", mileage: "",
  exitDate: "", exitTime: "", pickupDate: "", pickupTime: "", applyBonus: false, details: [],
};

// El backend usa null para fechas/horas vacías; el formulario usa ""
const fromApi = (r) => ({
  ...EMPTY, ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ""])),
  entryTime: time(r.entryTime), exitTime: time(r.exitTime), pickupTime: time(r.pickupTime),
  details: r.details.map((d) => ({ repairType: d.repairType })),
});

const toApi = (r, applyBonus) => ({
  id: r.id || null, vehicleId: r.vehicleId, mileage: Number(r.mileage), applyBonus,
  entryDate: r.entryDate, entryTime: r.entryTime,
  exitDate: r.exitDate || null, exitTime: r.exitTime || null,
  pickupDate: r.pickupDate || null, pickupTime: r.pickupTime || null,
  details: r.details.map((d) => ({ repairType: d.repairType })),
});

const Section = ({ step, title, subheader, children }) => (
  <Card sx={{ mb: 2.5 }}>
    <CardHeader title={`${step}. ${title}`} subheader={subheader} />
    <CardContent>{children}</CardContent>
  </Card>
);

const RepairOption = ({ type, vehicle, checked, onToggle }) => {
  const notAvailable = vehicle?.engineType === "ELECTRICO" && NOT_FOR_ELECTRIC.includes(type);
  const price = vehicle ? REPAIR_PRICES[type][vehicle.engineType] : null;
  return (
    <Box sx={(t) => ({
      border: `1px solid ${checked ? t.palette.primary.main : t.palette.divider}`, borderRadius: 2.5, px: 1.5, py: 0.5,
      backgroundColor: checked ? alpha(t.palette.primary.main, 0.05) : "transparent", opacity: notAvailable ? 0.55 : 1,
    })}>
      <FormControlLabel disabled={!vehicle || notAvailable} sx={{ width: "100%", m: 0 }}
                        control={<Checkbox checked={checked} onChange={() => onToggle(type)} />}
                        label={
                          <Box sx={{ py: 0.75 }}>
                            <Typography variant="body2" fontWeight={600}>{type}. {REPAIR_NAMES[type]}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {notAvailable ? "No aplica a vehículos eléctricos" : money(price)}
                            </Typography>
                          </Box>
                        } />
    </Box>
  );
};

const AddEditRepair = () => {
  const [repair, setRepair] = useState(() => ({ ...EMPTY, entryTime: currentTime() }));
  const [vehicles, setVehicles] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const notify = useNotify();

  useEffect(() => {
    vehicleService.getAll().then((r) => setVehicles(r.data)).catch((e) => setError(errorMessage(e)));
    if (id) {
      repairService.get(id).then((r) => setRepair(fromApi(r.data))).catch((e) => setError(errorMessage(e)));
    } else if (searchParams.get("vehicleId")) {
      setRepair((r) => ({ ...r, vehicleId: Number(searchParams.get("vehicleId")) }));
    }
  }, [id, searchParams]);

  const vehicle = vehicles.find((v) => v.id === repair.vehicleId) || null;
  const selected = repair.details.map((d) => d.repairType).sort((a, b) => a - b);
  const bonusAllowed = Boolean(vehicle) && BONUS_BRANDS.some((b) => b.toLowerCase() === vehicle.brand.toLowerCase());
  const referenceAmount = vehicle ? selected.reduce((sum, t) => sum + REPAIR_PRICES[t][vehicle.engineType], 0) : 0;

  const set = (field, value) => {
    setRepair((r) => ({ ...r, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };
  const change = (field) => (e) => set(field, e.target.value);

  const toggleRepair = (type) => {
    const details = selected.includes(type)
      ? repair.details.filter((d) => d.repairType !== type)
      : [...repair.details, { repairType: type }];
    set("details", details);
  };

  const save = (e) => {
    e.preventDefault();
    const found = validateRepair(repair);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setError("Revise los campos marcados en rojo antes de continuar.");
      return;
    }
    setError("");
    setSaving(true);
    const payload = toApi(repair, bonusAllowed && repair.applyBonus);
    const request = id ? repairService.update(payload) : repairService.create(payload);
    request
      .then((r) => {
        notify(`Reparación ${id ? "actualizada" : "registrada"}. Costo total: ${money(r.data.totalAmount)}`);
        navigate(`/repairs/${r.data.id}`);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setSaving(false));
  };

  const title = id ? "Editar reparación" : "Registrar reparación";
  const field = (name, label, type, help) => (
    <TextField label={label} type={type} value={repair[name]} onChange={change(name)} InputLabelProps={{ shrink: true }}
               error={Boolean(errors[name])} helperText={errors[name] || help} />
  );

  return (
    <Box component="form" noValidate onSubmit={save}>
      <PageHeader title={title} crumbs={[{ label: "Reparaciones", to: "/repairs" }, { label: title }]}
                  subtitle="Registre el ingreso del vehículo al taller y las reparaciones realizadas. El costo total se calcula automáticamente." />
      {error && <Alert severity="error" sx={{ mb: 2.5 }} role="alert" onClose={() => setError("")}>{error}</Alert>}
      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <Section step={1} title="Vehículo" subheader="Busque por patente. El vehículo debe estar registrado previamente.">
            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                <Autocomplete options={vehicles} value={vehicle}
                              getOptionLabel={(v) => `${v.plate} · ${v.brand} ${v.model}`}
                              isOptionEqualToValue={(a, b) => a.id === b.id}
                              onChange={(_e, v) => setRepair((r) => ({ ...r, vehicleId: v ? v.id : "", details: [], applyBonus: false }))}
                              noOptionsText="No hay vehículos con esa patente"
                              renderInput={(params) => (
                                <TextField {...params} label="Vehículo" required error={Boolean(errors.vehicleId)}
                                           helperText={errors.vehicleId || "Escriba la patente, por ejemplo ABCD12"} />
                              )} />
                <Button component={RouterLink} to="/vehicles/new" size="small" sx={{ mt: 0.5 }}>¿No está registrado? Registrar vehículo</Button>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField label="Kilometraje" required type="number" value={repair.mileage} onChange={change("mileage")}
                           error={Boolean(errors.mileage)} helperText={errors.mileage || "Kilómetros al ingresar"}
                           inputProps={{ min: 0 }} />
              </Grid>
            </Grid>
          </Section>

          <Section step={2} title="Ingreso al taller">
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>{field("entryDate", "Fecha de ingreso *", "date")}</Grid>
              <Grid item xs={12} sm={6}>{field("entryTime", "Hora de ingreso *", "time", "Lunes y jueves de 09:00 a 12:00 tienen 10% de descuento")}</Grid>
            </Grid>
          </Section>

          <Section step={3} title="Reparaciones realizadas" subheader="Marque una o más. El precio depende del tipo de motor del vehículo.">
            {!vehicle && <Alert severity="info" role="note" sx={{ mb: 2 }}>Seleccione primero el vehículo para ver los precios.</Alert>}
            <Grid container spacing={1.25} role="group" aria-label="Reparaciones realizadas">
              {Object.keys(REPAIR_NAMES).map(Number).map((t) => (
                <Grid item xs={12} md={6} key={t}>
                  <RepairOption type={t} vehicle={vehicle} checked={selected.includes(t)} onToggle={toggleRepair} />
                </Grid>
              ))}
            </Grid>
            {errors.details && <FormHelperText error sx={{ mt: 1.5, fontSize: "0.85rem" }}>{errors.details}</FormHelperText>}
          </Section>

          <Section step={4} title="Salida y retiro" subheader="Opcional. Complételo cuando el vehículo esté listo y cuando el cliente lo retire.">
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>{field("exitDate", "Fecha de salida del taller", "date")}</Grid>
              <Grid item xs={12} sm={6}>{field("exitTime", "Hora de salida del taller", "time")}</Grid>
              <Grid item xs={12} sm={6}>{field("pickupDate", "Fecha de retiro del cliente", "date", "Cada día de retraso tiene un recargo de 5%")}</Grid>
              <Grid item xs={12} sm={6}>{field("pickupTime", "Hora de retiro del cliente", "time")}</Grid>
            </Grid>
          </Section>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
            <CardHeader title="Resumen" />
            <CardContent>
              {vehicle ? (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6">{vehicle.plate}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {vehicle.brand} {vehicle.model} · {LABELS[vehicle.vehicleType]} · {LABELS[vehicle.engineType]} · {vehicle.manufactureYear}
                  </Typography>
                </Box>
              ) : (
                <Typography color="text.secondary" sx={{ mb: 2 }}>Ningún vehículo seleccionado</Typography>
              )}
              <Divider />
              <Stack spacing={0.75} sx={{ my: 2 }} aria-label="Reparaciones seleccionadas">
                {selected.length === 0 && <Typography variant="body2" color="text.secondary">Sin reparaciones seleccionadas</Typography>}
                {vehicle && selected.map((t) => (
                  <Stack key={t} direction="row" justifyContent="space-between" spacing={2}>
                    <Typography variant="body2">{REPAIR_NAMES[t]}</Typography>
                    <Typography variant="body2" fontWeight={600}>{money(REPAIR_PRICES[t][vehicle.engineType])}</Typography>
                  </Stack>
                ))}
              </Stack>
              <Divider />
              <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
                <Typography fontWeight={700}>Monto referencial</Typography>
                <Typography fontWeight={800} color="primary">{money(referenceAmount)}</Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Suma de reparaciones. Al registrar se aplican recargos, descuentos, bono e IVA.
              </Typography>
              <FormControlLabel sx={{ mt: 2, display: "flex" }} disabled={!bonusAllowed}
                                control={<Checkbox checked={Boolean(repair.applyBonus)} onChange={(e) => set("applyBonus", e.target.checked)} />}
                                label={bonusAllowed ? `Aplicar bono TopCar (${vehicle.brand})` : "Bono TopCar: solo Toyota, Ford, Hyundai y Honda"} />
              <Stack spacing={1.25} sx={{ mt: 2.5 }}>
                <Button type="submit" variant="contained" color="secondary" size="large" startIcon={<SaveRoundedIcon />} disabled={saving}>
                  {id ? "Guardar cambios" : "Registrar reparación"}
                </Button>
                <Button component={RouterLink} to={id ? `/repairs/${id}` : "/repairs"} color="inherit">Cancelar</Button>
                <Typography variant="caption" color="text.secondary" textAlign="center">
                  Atajo para guardar: <Kbd>Ctrl</Kbd> + <Kbd>Enter</Kbd>
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AddEditRepair;
