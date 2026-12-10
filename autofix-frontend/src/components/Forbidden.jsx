import { Link as RouterLink } from "react-router-dom";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import EmptyState from "./common/EmptyState";

const Forbidden = () => (
  <Card>
    <EmptyState icon={<LockRoundedIcon />} title="Esta sección es solo para administradores"
                description="Su perfil no tiene acceso a esta página. Si necesita usarla, solicite el permiso a un administrador."
                action={<Button component={RouterLink} to="/home" variant="contained">Volver al panel de control</Button>} />
  </Card>
);

export default Forbidden;
