import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { useKeycloak } from "@react-keycloak/web";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import AppLayout from "./layout/AppLayout";
import Home from "./components/Home";
import NotFound from "./components/NotFound";
import Forbidden from "./components/Forbidden";
import VehicleList from "./components/VehicleList";
import AddEditVehicle from "./components/AddEditVehicle";
import RepairList from "./components/RepairList";
import AddEditRepair from "./components/AddEditRepair";
import RepairDetail from "./components/RepairDetail";
import BonusList from "./components/BonusList";
import ReportR1 from "./components/ReportR1";
import MatrixReport from "./components/MatrixReport";
import ReportR3 from "./components/ReportR3";

const ALL = ["USER", "ADMIN"];
const ADMIN = ["ADMIN"];

// Protege una ruta según los roles del token (la seguridad real la aplica el backend con @PreAuthorize)
const PrivateRoute = ({ element, rolesAllowed, roles }) => {
  if (rolesAllowed && !rolesAllowed.some((r) => roles.includes(r))) {
    return <Forbidden />;
  }
  return element;
};

const Splash = ({ text }) => (
  <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
    <Box sx={{ textAlign: "center" }}>
      <CircularProgress />
      <Typography color="text.secondary" sx={{ mt: 2 }}>{text}</Typography>
    </Box>
  </Box>
);

function App() {
  const { keycloak, initialized } = useKeycloak();

  if (!initialized) return <Splash text="Cargando AutoFix…" />;

  if (!keycloak.authenticated) {
    keycloak.login().catch(() => window.location.reload());
    return <Splash text="Redirigiendo al inicio de sesión…" />;
  }

  const roles = keycloak.tokenParsed?.realm_access?.roles || [];
  const guard = (element, allowed) => <PrivateRoute roles={roles} element={element} rolesAllowed={allowed} />;

  return (
    <Router>
      <AppLayout roles={roles}>
        <Routes>
          <Route path="/" element={<Navigate to="/home" />} />
          <Route path="/home" element={<Home roles={roles} />} />

          {/* HU1 - Registro de vehículos */}
          <Route path="/vehicles" element={guard(<VehicleList roles={roles} />, ALL)} />
          <Route path="/vehicles/new" element={guard(<AddEditVehicle />, ALL)} />
          <Route path="/vehicles/:id/edit" element={guard(<AddEditVehicle />, ALL)} />

          {/* HU2 - Registro de reparaciones / HU3 - Cálculo del costo total */}
          <Route path="/repairs" element={guard(<RepairList roles={roles} />, ALL)} />
          <Route path="/repairs/new" element={guard(<AddEditRepair />, ALL)} />
          <Route path="/repairs/:id/edit" element={guard(<AddEditRepair />, ALL)} />
          <Route path="/repairs/:id" element={guard(<RepairDetail />, ALL)} />

          {/* Bonos TopCar (administración) */}
          <Route path="/bonuses" element={guard(<BonusList />, ADMIN)} />

          {/* HU4..HU7 - Reportes */}
          <Route path="/reports/r1" element={guard(<ReportR1 />, ALL)} />
          <Route path="/reports/r2" element={guard(<MatrixReport report="r2" />, ADMIN)} />
          <Route path="/reports/r3" element={guard(<ReportR3 />, ADMIN)} />
          <Route path="/reports/r4" element={guard(<MatrixReport report="r4" />, ADMIN)} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}

export default App;
