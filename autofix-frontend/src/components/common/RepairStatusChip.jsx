import Chip from "@mui/material/Chip";
import { repairStatus } from "../../utils/constants";

// Estado de la reparación en lenguaje del taller (heurística 2: coincidencia con el mundo real)
export default function RepairStatusChip({ repair }) {
  const status = repairStatus(repair);
  return <Chip size="small" label={status.label} color={status.color} variant={status.variant} />;
}
