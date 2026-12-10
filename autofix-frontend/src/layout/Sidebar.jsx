import { NavLink, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import { BRAND } from "../theme/theme";
import { NAV_SECTIONS } from "./navigation";
import BrandLogo from "./BrandLogo";
import Kbd from "../components/common/Kbd";

// Barra lateral oscura con la sección activa resaltada (heurística 1 y 6: el usuario siempre sabe dónde está)
export default function Sidebar({ isAdmin, onNavigate }) {
  const { pathname } = useLocation();

  return (
    <Box component="nav" aria-label="Menú principal"
         sx={{ height: "100%", display: "flex", flexDirection: "column", backgroundColor: BRAND.navy, color: "#C9D3E8" }}>
      <Box sx={{ px: 2.5, py: 2.5 }}>
        <BrandLogo />
      </Box>
      <Box sx={{ flexGrow: 1, overflowY: "auto", px: 1.5 }}>
        {NAV_SECTIONS.map((section) => {
          const items = section.items.filter((i) => !i.admin || isAdmin);
          if (items.length === 0) return null;
          return (
            <Box key={section.title} sx={{ mb: 2 }}>
              <Typography variant="overline" sx={{ px: 1.5, color: alpha("#FFFFFF", 0.45), fontSize: "0.68rem" }}>
                {section.title}
              </Typography>
              <List dense disablePadding>
                {items.map((item) => {
                  const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
                  return (
                    <ListItemButton key={item.path} component={NavLink} to={item.path} onClick={onNavigate}
                                    aria-current={active ? "page" : undefined}
                                    sx={{
                                      my: 0.25, py: 1, color: active ? "#FFFFFF" : "inherit",
                                      backgroundColor: active ? alpha(BRAND.orange, 0.16) : "transparent",
                                      boxShadow: active ? `inset 3px 0 0 ${BRAND.orange}` : "none",
                                      "&:hover": { backgroundColor: alpha("#FFFFFF", 0.07), color: "#FFFFFF" },
                                    }}>
                      <ListItemIcon sx={{ minWidth: 38, color: active ? BRAND.orange : alpha("#FFFFFF", 0.6) }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: "0.9rem" }} />
                      {item.shortcut && <Kbd dark>{item.shortcut}</Kbd>}
                    </ListItemButton>
                  );
                })}
              </List>
            </Box>
          );
        })}
      </Box>
      <Box sx={{ px: 2.5, py: 2, borderTop: `1px solid ${alpha("#FFFFFF", 0.08)}` }}>
        <Typography variant="caption" sx={{ color: alpha("#FFFFFF", 0.45) }}>
          AutoFix · Gestión de reparaciones
        </Typography>
      </Box>
    </Box>
  );
}
