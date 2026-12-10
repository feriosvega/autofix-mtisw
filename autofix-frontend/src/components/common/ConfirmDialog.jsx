import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

// Confirmación explícita antes de acciones irreversibles (heurística 5: prevención de errores)
export default function ConfirmDialog({ open, title, message, confirmLabel = "Eliminar", onConfirm, onCancel }) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth aria-labelledby="confirm-title">
      <DialogTitle id="confirm-title">
        <Stack direction="row" spacing={1.5} alignItems="center">
          <WarningAmberRoundedIcon color="error" />
          <span>{title}</span>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onCancel} color="inherit">Cancelar</Button>
        <Button onClick={onConfirm} variant="contained" color="error" autoFocus>{confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}
