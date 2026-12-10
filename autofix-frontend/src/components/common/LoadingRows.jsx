import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";

const ROW_KEYS = ["a", "b", "c", "d", "e"];

// Indicador de carga con la forma del contenido (el usuario sabe que el sistema está trabajando)
export default function LoadingRows({ rows = 5 }) {
  return (
    <Stack spacing={1.2} sx={{ p: 2 }} aria-label="Cargando datos" role="progressbar">
      {ROW_KEYS.slice(0, rows).map((k) => <Skeleton key={k} variant="rounded" height={40} />)}
    </Stack>
  );
}
