import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import DirectionsCarFilledRoundedIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import vehicleService from "../services/vehicle.service";
import PageHeader from "./common/PageHeader";
import EmptyState from "./common/EmptyState";
import LoadingRows from "./common/LoadingRows";
import ConfirmDialog from "./common/ConfirmDialog";
import SearchField from "./common/SearchField";
import { useNotify } from "./common/NotificationProvider";
import { LABELS } from "../utils/constants";
import { errorMessage } from "../utils/format";

const matches = (v, query) =>
  `${v.plate} ${v.brand} ${v.model}`.toLowerCase().includes(query.trim().toLowerCase());

const VehicleList = ({ roles }) => {
  const [vehicles, setVehicles] = useState(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const navigate = useNavigate();
  const notify = useNotify();
  const isAdmin = roles.includes("ADMIN");

  const load = () => {
    vehicleService
      .getAll()
      .then((r) => setVehicles(r.data.sort((a, b) => a.plate.localeCompare(b.plate))))
      .catch((e) => setError(errorMessage(e)));
  };

  useEffect(() => {
    load();
  }, []);

  const confirmDelete = () => {
    const vehicle = toDelete;
    setToDelete(null);
    vehicleService
      .remove(vehicle.id)
      .then(() => {
        notify(`Vehículo ${vehicle.plate} eliminado`);
        load();
      })
      .catch((e) => setError(errorMessage(e)));
  };

  const visible = (vehicles || []).filter((v) => matches(v, query));

  return (
    <>
      <PageHeader title="Vehículos" crumbs={[{ label: "Vehículos" }]}
                  subtitle="Vehículos que han llegado al taller. Registre cada vehículo una sola vez y luego ingréselo al taller cuantas veces sea necesario."
                  actions={<Button variant="contained" color="secondary" startIcon={<AddRoundedIcon />} component={RouterLink} to="/vehicles/new">Registrar vehículo</Button>} />
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      <Card>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2 }}>
          <SearchField value={query} onChange={setQuery} placeholder="Patente, marca o modelo" label="Buscar vehículo" />
          <Typography variant="body2" color="text.secondary">{visible.length} de {vehicles?.length ?? 0} vehículos</Typography>
        </Stack>
        {vehicles === null && !error && <LoadingRows />}
        {vehicles?.length === 0 && (
          <EmptyState icon={<DirectionsCarFilledRoundedIcon />} title="Aún no hay vehículos registrados"
                      description="Registre el primer vehículo que llega al taller para poder ingresar sus reparaciones."
                      action={<Button variant="contained" component={RouterLink} to="/vehicles/new">Registrar vehículo</Button>} />
        )}
        {vehicles?.length > 0 && visible.length === 0 && (
          <EmptyState icon={<DirectionsCarFilledRoundedIcon />} title="Sin resultados"
                      description={`No hay vehículos que coincidan con «${query}».`}
                      action={<Button onClick={() => setQuery("")}>Limpiar búsqueda</Button>} />
        )}
        {visible.length > 0 && (
          <TableContainer>
            <Table aria-label="Vehículos registrados">
              <TableHead>
                <TableRow>
                  <TableCell>Patente</TableCell>
                  <TableCell>Vehículo</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Motor</TableCell>
                  <TableCell align="center">Año</TableCell>
                  <TableCell align="center">Asientos</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visible.map((v) => (
                  <TableRow key={v.id} hover>
                    <TableCell><Chip label={v.plate} size="small" sx={{ fontFamily: "monospace", fontWeight: 700, letterSpacing: 1 }} /></TableCell>
                    <TableCell><Typography fontWeight={600}>{v.brand}</Typography><Typography variant="body2" color="text.secondary">{v.model}</Typography></TableCell>
                    <TableCell>{LABELS[v.vehicleType]}</TableCell>
                    <TableCell>{LABELS[v.engineType]}</TableCell>
                    <TableCell align="center">{v.manufactureYear}</TableCell>
                    <TableCell align="center">{v.seats}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Button size="small" variant="outlined" startIcon={<LoginRoundedIcon />} sx={{ mr: 1 }}
                              onClick={() => navigate(`/repairs/new?vehicleId=${v.id}`)}>Ingresar al taller</Button>
                      <Tooltip title="Editar vehículo">
                        <IconButton aria-label={`Editar ${v.plate}`} onClick={() => navigate(`/vehicles/${v.id}/edit`)}><EditRoundedIcon /></IconButton>
                      </Tooltip>
                      {isAdmin && (
                        <Tooltip title="Eliminar vehículo">
                          <IconButton aria-label={`Eliminar ${v.plate}`} color="error" onClick={() => setToDelete(v)}><DeleteOutlineRoundedIcon /></IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
      <ConfirmDialog open={Boolean(toDelete)} title="¿Eliminar vehículo?"
                     message={`Se eliminará el vehículo ${toDelete?.plate}. Esta acción no se puede deshacer. Solo es posible si no tiene reparaciones registradas.`}
                     onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
};

export default VehicleList;
