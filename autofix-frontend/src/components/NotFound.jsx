import { Link as RouterLink } from "react-router-dom";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import TravelExploreRoundedIcon from "@mui/icons-material/TravelExploreRounded";
import EmptyState from "./common/EmptyState";

const NotFound = () => (
  <Card>
    <EmptyState icon={<TravelExploreRoundedIcon />} title="No encontramos esta página"
                description="Es posible que la dirección esté mal escrita o que la página haya cambiado de lugar."
                action={<Button component={RouterLink} to="/home" variant="contained">Ir al panel de control</Button>} />
  </Card>
);

export default NotFound;
