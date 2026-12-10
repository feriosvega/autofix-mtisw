import Box from "@mui/material/Box";
import { BRAND } from "../../theme/theme";

// Tecla de un atajo, con el aspecto de una tecla física (heurística 7: flexibilidad y eficiencia)
export default function Kbd({ children, dark = false }) {
  return (
    <Box component="kbd"
         sx={{
           display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 22, height: 22, px: 0.75,
           fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 700, lineHeight: 1, borderRadius: "6px",
           color: dark ? "rgba(255,255,255,0.7)" : BRAND.navy,
           backgroundColor: dark ? "rgba(255,255,255,0.08)" : "#F3F5F9",
           border: `1px solid ${dark ? "rgba(255,255,255,0.16)" : BRAND.border}`,
           boxShadow: dark ? "none" : `inset 0 -1px 0 ${BRAND.border}`,
         }}>
      {children}
    </Box>
  );
}
