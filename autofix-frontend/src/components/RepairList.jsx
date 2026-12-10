import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import BuildCircleRoundedIcon from "@mui/icons-material/BuildCircleRounded";
import repairService from "../services/repair.service";
import vehicleService from "../services/vehicle.service";
import PageHeader from "./common/PageHeader";
import EmptyState from "./common/EmptyState";
import LoadingRows from "./common/LoadingRows";
import ConfirmDialog from "./common/ConfirmDialog";
import SearchField from "./common/SearchField";
import RepairStatusChip from "./common/RepairStatusChip";
import { useNotify } from "./common/NotificationProvider";
import { repairStatus } from "../utils/constants";
import { dateTime, errorMessage, money } from "../utils/format";

const TABS = [
  { key: "all", label: "Todas" },
  { key: "workshop", label: "En taller" },
  { key: "ready", label: "Listas para retiro" },
  { key: "delivered", label: "Entregadas" },
];

const RepairList = ({ roles }) => {
  const [repairs, setRepairs] = useState(null);
  const [vehicles, setVehicles] = useState({});
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const navigate = useNavigate();
  const notify = useNotify();
  const isAdmin = roles.includes("ADMIN");

  const load = () => {
    Promise.all([vehicleService.getAll(), repairService.getAll()])
      .then(([v, r]) => {
        setVehicles(Object.fromEntries(v.data.map((x) => [x.id, x])));
        setRepairs(r.data.sort((a, b) => `${b.entryDate}${b.entryTime}`.localeCompare(`${a.entryDate}${a.entryTime}`)));
      })
      .catch((e) => setError(errorMessage(e)));
  };

  useEffect(() => {
    load();
  }, []);

  // HU3: recalcula el costo total con los datos actuales (ej. después de registrar el retiro)
  const recalculate = (repair) => {
    repairService
      .calculate(repair.id)
      .then((r) => {
        notify(`Costo de ${vehicles[repair.vehicleId]?.plate} recalculado: ${money(r.data.totalAmount)}`);
        load();
      })
      .catch((e) => setError(errorMessage(e)));
  };

  const confirmDelete = () => {
    const repair = toDelete;
    setToDelete(null);
    repairService
      .remove(repair.id)
      .then(() => {
        notify("Reparación eliminada");
        load();
      })
      .catch((e) => setError(errorMessage(e)));
  };

  const all = repairs || [];
  const count = (key) => (key === "all" ? all.length : all.filter((r) => repairStatus(r).key === key).length);
  const visible = all
    .filter((r) => tab === "all" || repairStatus(r).key === tab)
    .filter((r) => (vehicles[r.vehicleId]?.plate || "").toLowerCase().includes(query.trim().toLowerCase()));
  const pageRows = visible.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <PageHeader title="Reparaciones" crumbs={[{ label: "Reparaciones" }]}
                  subtitle="Historial de ingresos al taller con su estado y costo total."
                  actions={<Button variant="contained" color="secondary" startIcon={<AddRoundedIcon />} component={RouterLink} to="/repairs/new">Registrar reparación</Button>} />
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      <Card>
        <Tabs value={tab} onChange={(_e, v) => { setTab(v); setPage(0); }} variant="scrollable" sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}>
          {TABS.map((t) => (
            <Tab key={t.key} value={t.key} label={<Stack direction="row" spacing={1} alignItems="center"><span>{t.label}</span><Chip size="small" label={count(t.key)} /></Stack>} />
          ))}
        </Tabs>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2 }}>
          <SearchField value={query} onChange={(v) => { setQuery(v); setPage(0); }} placeholder="Buscar por patente" label="Buscar reparación por patente" />
          <Typography variant="body2" color="text.secondary">{visible.length} reparaciones</Typography>
        </Stack>
        {repairs === null && !error && <LoadingRows />}
        {repairs?.length === 0 && (
          <EmptyState icon={<BuildCircleRoundedIcon />} title="Aún no hay reparaciones registradas"
                      description="Registre el primer ingreso al taller para comenzar el historial."
                      action={<Button variant="contained" component={RouterLink} to="/repairs/new">Registrar reparación</Button>} />
        )}
        {repairs?.length > 0 && visible.length === 0 && (
          <EmptyState icon={<BuildCircleRoundedIcon />} title="Sin resultados" description="No hay reparaciones con ese filtro."
                      action={<Button onClick={() => { setQuery(""); setTab("all"); }}>Quitar filtros</Button>} />
        )}
        {visible.length > 0 && (
          <>
            <TableContainer>
              <Table aria-label="Historial de reparaciones">
                <TableHead>
                  <TableRow>
                    <TableCell>Patente</TableCell>
                    <TableCell>Ingreso</TableCell>
                    <TableCell>Salida del taller</TableCell>
                    <TableCell>Retiro del cliente</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell align="center">Reparaciones</TableCell>
                    <TableCell align="right">Costo total</TableCell>
                    <TableCell align="right">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((r) => {
                    const v = vehicles[r.vehicleId];
                    return (
                      <TableRow key={r.id} hover>
                        <TableCell>
                          <Typography fontWeight={700} sx={{ fontFamily: "monospace", letterSpacing: 1 }}>{v?.plate}</Typography>
                          <Typography variant="caption" color="text.secondary">{v?.brand} {v?.model}</Typography>
                        </TableCell>
                        <TableCell>{dateTime(r.entryDate, r.entryTime)}</TableCell>
                        <TableCell>{dateTime(r.exitDate, r.exitTime) || "—"}</TableCell>
                        <TableCell>{dateTime(r.pickupDate, r.pickupTime) || "—"}</TableCell>
                        <TableCell><RepairStatusChip repair={r} /></TableCell>
                        <TableCell align="center">{r.details.length}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>{money(r.totalAmount)}</TableCell>
                        <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                          <Tooltip title="Ver detalle del costo">
                            <IconButton aria-label={`Ver detalle ${v?.plate}`} onClick={() => navigate(`/repairs/${r.id}`)}><VisibilityRoundedIcon /></IconButton>
                          </Tooltip>
                          <Tooltip title="Editar (registrar salida o retiro)">
                            <IconButton aria-label={`Editar reparación ${v?.plate}`} onClick={() => navigate(`/repairs/${r.id}/edit`)}><EditRoundedIcon /></IconButton>
                          </Tooltip>
                          <Tooltip title="Recalcular costo total">
                            <IconButton aria-label={`Recalcular ${v?.plate}`} onClick={() => recalculate(r)}><CalculateRoundedIcon /></IconButton>
                          </Tooltip>
                          {isAdmin && (
                            <Tooltip title="Eliminar reparación">
                              <IconButton aria-label={`Eliminar reparación ${v?.plate}`} color="error" onClick={() => setToDelete(r)}><DeleteOutlineRoundedIcon /></IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ borderTop: 1, borderColor: "divider" }}>
              <TablePagination component="div" count={visible.length} page={page} rowsPerPage={rowsPerPage}
                               onPageChange={(_e, p) => setPage(p)} rowsPerPageOptions={[10, 25, 50]}
                               onRowsPerPageChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(0); }} />
            </Box>
          </>
        )}
      </Card>
      <ConfirmDialog open={Boolean(toDelete)} title="¿Eliminar reparación?"
                     message={`Se eliminará el ingreso del ${dateTime(toDelete?.entryDate, toDelete?.entryTime)} del vehículo ${vehicles[toDelete?.vehicleId]?.plate}. Si usó un bono TopCar, el bono se devuelve. Esta acción no se puede deshacer.`}
                     onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
};

export default RepairList;
