import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import MarkEmailReadRoundedIcon from "@mui/icons-material/MarkEmailReadRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import CardGiftcardRoundedIcon from "@mui/icons-material/CardGiftcardRounded";
import bonusService from "../services/bonus.service";
import PageHeader from "./common/PageHeader";
import EmptyState from "./common/EmptyState";
import ConfirmDialog from "./common/ConfirmDialog";
import { useNotify } from "./common/NotificationProvider";
import { BONUS_BRANDS, MONTHS } from "../utils/constants";
import { errorMessage, money } from "../utils/format";

const now = new Date();
const EXAMPLE = `- Toyota: 5 bonos de 70.000 pesos
- Ford: 2 bonos de 50.000 pesos
- Hyundai: 1 bono de 30.000 pesos
- Honda: 7 bonos de 40.000 pesos`;

// Bonos del convenio con TopCar: se cargan al inicio de cada mes (pegando el correo o por marca)
const BonusList = () => {
  const [bonuses, setBonuses] = useState([]);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [mode, setMode] = useState("email");
  const [bonus, setBonus] = useState({ brand: "Toyota", quantity: "", amount: "" });
  const [email, setEmail] = useState(EXAMPLE);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const notify = useNotify();

  const load = () => {
    bonusService.getAll().then((r) => setBonuses(r.data)).catch((e) => setError(errorMessage(e)));
  };

  useEffect(() => {
    load();
  }, []);

  const saveOne = () => {
    if (Number(bonus.quantity) < 0 || Number(bonus.amount) <= 0 || bonus.quantity === "") {
      setError("Ingrese una cantidad de bonos (0 o más) y un monto mayor a 0.");
      return;
    }
    bonusService
      .create({ ...bonus, quantity: Number(bonus.quantity), amount: Number(bonus.amount), bonusYear: year, bonusMonth: month })
      .then(() => { notify(`Bonos de ${bonus.brand} registrados para ${MONTHS[month - 1]} ${year}`); load(); })
      .catch((e) => setError(errorMessage(e)));
  };

  const saveEmail = () => {
    bonusService
      .fromEmail(email, year, month)
      .then((r) => { notify(`${r.data.length} marcas registradas desde el correo`); load(); })
      .catch((e) => setError(errorMessage(e)));
  };

  const confirmDelete = () => {
    const b = toDelete;
    setToDelete(null);
    bonusService
      .remove(b.id)
      .then(() => { notify(`Bonos de ${b.brand} eliminados`); load(); })
      .catch((e) => setError(errorMessage(e)));
  };

  return (
    <>
      <PageHeader title="Bonos TopCar" crumbs={[{ label: "Bonos TopCar" }]}
                  subtitle="Bonos de descuento del convenio con TopCar para Toyota, Ford, Hyundai y Honda. Solo se puede aplicar un bono por vehículo." />
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardHeader title="Cargar bonos del mes" />
            <CardContent>
              <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                <TextField select label="Mes" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                  {MONTHS.map((m, i) => <MenuItem key={m} value={i + 1}>{m}</MenuItem>)}
                </TextField>
                <TextField label="Año" type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
              </Stack>
              <Tabs value={mode} onChange={(_e, v) => setMode(v)} sx={{ mb: 2 }}>
                <Tab value="email" label="Pegar correo" />
                <Tab value="manual" label="Por marca" />
              </Tabs>
              {mode === "email" ? (
                <>
                  <TextField multiline minRows={5} label="Texto del correo de TopCar" value={email} onChange={(e) => setEmail(e.target.value)}
                             helperText="Una línea por marca, por ejemplo: «- Toyota: 5 bonos de 70.000 pesos»" />
                  <Button variant="contained" startIcon={<MarkEmailReadRoundedIcon />} onClick={saveEmail} sx={{ mt: 2 }}>Cargar desde el correo</Button>
                </>
              ) : (
                <>
                  <Stack spacing={2}>
                    <TextField select label="Marca" value={bonus.brand} onChange={(e) => setBonus({ ...bonus, brand: e.target.value })}>
                      {BONUS_BRANDS.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                    </TextField>
                    <Stack direction="row" spacing={2}>
                      <TextField label="N° de bonos" type="number" value={bonus.quantity} onChange={(e) => setBonus({ ...bonus, quantity: e.target.value })} />
                      <TextField label="Monto de cada bono" type="number" value={bonus.amount} onChange={(e) => setBonus({ ...bonus, amount: e.target.value })} />
                    </Stack>
                  </Stack>
                  <Button variant="contained" startIcon={<SaveRoundedIcon />} onClick={saveOne} sx={{ mt: 2 }}>Guardar bonos</Button>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card>
            <CardHeader title="Bonos disponibles" subheader="Al aplicar un bono en una reparación se descuenta de la cantidad disponible" />
            <CardContent>
              {bonuses.length === 0 ? (
                <EmptyState icon={<CardGiftcardRoundedIcon />} title="No hay bonos cargados" description="Pegue el correo de TopCar para cargar los bonos del mes." />
              ) : (
                <Table size="small" aria-label="Bonos disponibles">
                  <TableHead>
                    <TableRow>
                      <TableCell>Período</TableCell>
                      <TableCell>Marca</TableCell>
                      <TableCell align="center">Disponibles</TableCell>
                      <TableCell align="right">Monto c/u</TableCell>
                      <TableCell align="right">Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bonuses.map((b) => (
                      <TableRow key={b.id} hover>
                        <TableCell>{MONTHS[b.bonusMonth - 1]} {b.bonusYear}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{b.brand}</TableCell>
                        <TableCell align="center">{b.quantity}</TableCell>
                        <TableCell align="right">{money(b.amount)}</TableCell>
                        <TableCell align="right">
                          <Tooltip title="Eliminar bonos">
                            <IconButton color="error" aria-label={`Eliminar bonos ${b.brand}`} onClick={() => setToDelete(b)}><DeleteOutlineRoundedIcon /></IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <ConfirmDialog open={Boolean(toDelete)} title="¿Eliminar bonos?"
                     message={`Se eliminarán los bonos de ${toDelete?.brand} de ${MONTHS[(toDelete?.bonusMonth || 1) - 1]} ${toDelete?.bonusYear}.`}
                     onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
};

export default BonusList;
