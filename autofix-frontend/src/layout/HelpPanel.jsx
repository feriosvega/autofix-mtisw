import { useLocation } from "react-router-dom";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import Stack from "@mui/material/Stack";
import { helpFor } from "./helpContent";
import { SHORTCUT_LIST } from "./shortcuts";
import Kbd from "../components/common/Kbd";

export default function HelpPanel({ open, onClose }) {
  const { pathname } = useLocation();
  const help = helpFor(pathname);

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: { xs: "100%", sm: 380 } } }}>
      <Box sx={{ p: 3 }} role="dialog" aria-label="Ayuda">
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="overline" color="secondary">Ayuda</Typography>
          <IconButton onClick={onClose} aria-label="Cerrar ayuda"><CloseRoundedIcon /></IconButton>
        </Box>
        <Typography variant="h5" sx={{ mb: 2 }}>{help.title}</Typography>
        <List dense>
          {help.steps.map((step) => (
            <ListItem key={step} alignItems="flex-start" disableGutters>
              <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}><CheckCircleRoundedIcon color="primary" fontSize="small" /></ListItemIcon>
              <ListItemText primary={step} />
            </ListItem>
          ))}
        </List>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>Atajos de teclado</Typography>
        <Stack spacing={1} component="ul" aria-label="Atajos de teclado" sx={{ listStyle: "none", p: 0, m: 0 }}>
          {SHORTCUT_LIST.map((s) => (
            <Stack key={s.label} component="li" direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
              <Typography variant="body2">{s.label}</Typography>
              <Stack direction="row" spacing={0.5}>{s.keys.map((k) => <Kbd key={k}>{k}</Kbd>)}</Stack>
            </Stack>
          ))}
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
          Las teclas sueltas funcionan cuando no está escribiendo en un campo.
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography variant="body2" color="text.secondary">
          ¿Necesita más ayuda? Contacte al administrador del taller.
        </Typography>
      </Box>
    </Drawer>
  );
}
