import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import BuildRoundedIcon from "@mui/icons-material/BuildRounded";
import { BRAND } from "../theme/theme";

export default function BrandLogo() {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
      <Box sx={{
        width: 38, height: 38, borderRadius: "11px", display: "grid", placeItems: "center", color: "#FFFFFF",
        background: `linear-gradient(135deg, ${BRAND.orange} 0%, #FF9A4D 100%)`, boxShadow: "0 6px 14px rgba(242,107,29,0.35)",
      }}>
        <BuildRoundedIcon fontSize="small" />
      </Box>
      <Box>
        <Typography sx={{ color: "#FFFFFF", fontWeight: 800, fontSize: "1.15rem", lineHeight: 1.1, letterSpacing: "-0.02em" }}>
          AutoFix
        </Typography>
        <Typography sx={{ color: "rgba(255,255,255,0.55)", fontSize: "0.72rem", lineHeight: 1.2 }}>
          Red de talleres
        </Typography>
      </Box>
    </Box>
  );
}
