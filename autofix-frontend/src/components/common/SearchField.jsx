import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import Kbd from "./Kbd";

// Buscador con botón para limpiar (control y libertad del usuario) y atajo «/» para llegar a él
export default function SearchField({ value, onChange, placeholder, label = "Buscar" }) {
  return (
    <TextField size="small" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
               inputProps={{ "aria-label": label, "data-shortcut": "search" }} sx={{ maxWidth: 360 }}
               InputProps={{
                 startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment>,
                 endAdornment: value ? (
                   <InputAdornment position="end">
                     <IconButton size="small" aria-label="Limpiar búsqueda" onClick={() => onChange("")}><CloseRoundedIcon fontSize="small" /></IconButton>
                   </InputAdornment>
                 ) : <InputAdornment position="end"><Kbd>/</Kbd></InputAdornment>,
               }} />
  );
}
