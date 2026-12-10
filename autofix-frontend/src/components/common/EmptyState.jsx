import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";

// Estado vacío con explicación y siguiente paso sugerido (en vez de una tabla en blanco)
export default function EmptyState({ icon, title, description, action }) {
  return (
    <Box sx={{ textAlign: "center", py: 7, px: 2 }}>
      <Box sx={(t) => ({
        width: 72, height: 72, mx: "auto", mb: 2, borderRadius: "50%", display: "grid", placeItems: "center",
        color: "primary.main", backgroundColor: alpha(t.palette.primary.main, 0.08), "& svg": { fontSize: 36 },
      })}>
        {icon}
      </Box>
      <Typography variant="h6">{title}</Typography>
      {description && <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2.5, maxWidth: 460, mx: "auto" }}>{description}</Typography>}
      {action}
    </Box>
  );
}
