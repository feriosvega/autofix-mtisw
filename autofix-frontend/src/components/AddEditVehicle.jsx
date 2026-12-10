import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import Autocomplete from "@mui/material/Autocomplete";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import vehicleService from "../services/vehicle.service";
import PageHeader from "./common/PageHeader";
import { useNotify } from "./common/NotificationProvider";
import { COMMON_BRANDS, ENGINE_TYPES, LABELS, PLATE_PATTERN, VEHICLE_TYPES } from "../utils/constants";
import { errorMessage } from "../utils/format";
import Typography from "@mui/material/Typography";
import Kbd from "./common/Kbd";

const EMPTY = { plate: "", brand: "", model: "", vehicleType: "SEDAN", manufactureYear: "", engineType: "GASOLINA", seats: 5 };
const MAX_YEAR = new Date().getFullYear() + 1;

// Validación en el formulario: los errores se muestran junto al campo, con el formato esperado
export const validateVehicle = (v) => {
  const errors = {};
  if (!PLATE_PATTERN.test(v.plate)) errors.plate = "Debe tener 4 letras y 2 números, por ejemplo ABCD12";
  if (!v.brand.trim()) errors.brand = "Indique la marca del vehículo";
  if (!v.model.trim()) errors.model = "Indique el modelo del vehículo";
  const year = Number(v.manufactureYear);
  if (!Number.isInteger(year) || year < 1950 || year > MAX_YEAR) errors.manufactureYear = `Ingrese un año entre 1950 y ${MAX_YEAR}`;
  const seats = Number(v.seats);
  if (!Number.isInteger(seats) || seats < 1 || seats > 60) errors.seats = "Ingrese un número entre 1 y 60";
  return errors;
};

const AddEditVehicle = () => {
  const [vehicle, setVehicle] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();

  useEffect(() => {
    if (id) {
      vehicleService.get(id).then((r) => setVehicle(r.data)).catch((e) => setError(errorMessage(e)));
    }
  }, [id]);

  const set = (field, value) => {
    setVehicle((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };
  const change = (field) => (e) => set(field, e.target.value);

  const save = (e) => {
    e.preventDefault();
    const found = validateVehicle(vehicle);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    const request = id ? vehicleService.update(vehicle) : vehicleService.create(vehicle);
    request
      .then(() => {
        notify(`Vehículo ${vehicle.plate} ${id ? "actualizado" : "registrado"} correctamente`);
        navigate("/vehicles");
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setSaving(false));
  };

  const title = id ? "Editar vehículo" : "Registrar vehículo";

  return (
    <>
      <PageHeader title={title} crumbs={[{ label: "Vehículos", to: "/vehicles" }, { label: title }]}
                  subtitle="Datos del vehículo según el registro del taller. Los campos marcados con * son obligatorios." />
      <Card sx={{ maxWidth: 820 }}>
        <CardContent component="form" noValidate onSubmit={save} sx={{ p: { xs: 2.5, md: 3.5 } }}>
          {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>{error}</Alert>}
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6}>
              <TextField label="Patente" required value={vehicle.plate} error={Boolean(errors.plate)}
                         onChange={(e) => set("plate", e.target.value.toUpperCase().replaceAll(/[^A-Z0-9]/g, "").slice(0, 6))}
                         helperText={errors.plate || "4 letras y 2 números. Ej: ABCD12"}
                         inputProps={{ style: { fontFamily: "monospace", letterSpacing: 2, fontWeight: 700 } }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Autocomplete freeSolo options={COMMON_BRANDS} value={vehicle.brand}
                            onInputChange={(_e, value) => set("brand", value)}
                            renderInput={(params) => (
                              <TextField {...params} label="Marca" required error={Boolean(errors.brand)}
                                         helperText={errors.brand || "Elija de la lista o escriba otra marca"} />
                            )} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Modelo" required value={vehicle.model} onChange={change("model")}
                         error={Boolean(errors.model)} helperText={errors.model || "Ej: Corolla, Rio, Ranger"} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Año de fabricación" required type="number" value={vehicle.manufactureYear} onChange={change("manufactureYear")}
                         error={Boolean(errors.manufactureYear)} helperText={errors.manufactureYear || "Se usa para el recargo por antigüedad"} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField select label="Tipo de vehículo" value={vehicle.vehicleType} onChange={change("vehicleType")}>
                {VEHICLE_TYPES.map((t) => <MenuItem key={t} value={t}>{LABELS[t]}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField select label="Tipo de motor" value={vehicle.engineType} onChange={change("engineType")}
                         helperText="Define el precio de cada reparación">
                {ENGINE_TYPES.map((t) => <MenuItem key={t} value={t}>{LABELS[t]}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="Número de asientos" required type="number" value={vehicle.seats} onChange={change("seats")}
                         error={Boolean(errors.seats)} helperText={errors.seats} />
            </Grid>
          </Grid>
          <Stack direction="row" spacing={1.5} justifyContent="flex-end" alignItems="center" sx={{ mt: 4 }}>
            <Typography variant="caption" color="text.secondary" sx={{ mr: "auto", display: { xs: "none", sm: "block" } }}>
              Atajo para guardar: <Kbd>Ctrl</Kbd> + <Kbd>Enter</Kbd>
            </Typography>
            <Button component={RouterLink} to="/vehicles" color="inherit">Cancelar</Button>
            <Button type="submit" variant="contained" startIcon={<SaveRoundedIcon />} disabled={saving}>
              {id ? "Guardar cambios" : "Registrar vehículo"}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
};

export default AddEditVehicle;
