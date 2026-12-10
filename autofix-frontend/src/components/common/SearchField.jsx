import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

// Buscador con botón para limpiar (control y libertad del usuario)
export default function SearchField({ value, onChange, placeholder, label = "Buscar" }) {
  return (
    <TextField size="small" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
               inputProps={{ "aria-label": label }} sx={{ maxWidth: 360 }}
               InputProps={{
                 startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment>,
                 endAdornment: value ? (
                   <InputAdornment position="end">
                     <IconButton size="small" aria-label="Limpiar búsqueda" onClick={() => onChange("")}><CloseRoundedIcon fontSize="small" /></IconButton>
                   </InputAdornment>
                 ) : null,
               }} />
  );
}
