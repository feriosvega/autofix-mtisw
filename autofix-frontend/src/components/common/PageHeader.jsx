import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import NavigateNextRoundedIcon from "@mui/icons-material/NavigateNextRounded";

// Encabezado común a todas las vistas: ruta de navegación, título, descripción y acciones principales
export default function PageHeader({ title, subtitle, crumbs = [], actions }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Breadcrumbs separator={<NavigateNextRoundedIcon fontSize="small" />} aria-label="Ruta de navegación" sx={{ mb: 1 }}>
        <Link component={RouterLink} to="/home" underline="hover" color="text.secondary">Inicio</Link>
        {crumbs.map((c, i) => {
          if (c.to) {
            return <Link key={c.label} component={RouterLink} to={c.to} underline="hover" color="text.secondary">{c.label}</Link>;
          }
          const last = i === crumbs.length - 1;
          return (
            <Typography key={c.label} color={last ? "text.primary" : "text.secondary"} fontWeight={last ? 600 : 400}
                        aria-current={last ? "page" : undefined}>{c.label}</Typography>
          );
        })}
      </Breadcrumbs>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems={{ sm: "flex-end" }}>
        <Box>
          <Typography variant="h4" component="h1">{title}</Typography>
          {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 760 }}>{subtitle}</Typography>}
        </Box>
        {actions && <Stack direction="row" spacing={1.5} sx={{ flexShrink: 0 }}>{actions}</Stack>}
      </Stack>
    </Box>
  );
}
