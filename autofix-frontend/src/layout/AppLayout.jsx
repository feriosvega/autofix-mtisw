import { useCallback, useState } from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import Sidebar from "./Sidebar";
import UserMenu from "./UserMenu";
import HelpPanel from "./HelpPanel";
import useKeyboardShortcuts from "./useKeyboardShortcuts";
import Footer from "../components/Footer";
import { BRAND } from "../theme/theme";

const DRAWER_WIDTH = 264;

export default function AppLayout({ roles, children }) {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const isAdmin = roles.includes("ADMIN");
  const openHelp = useCallback(() => setHelpOpen(true), []);
  useKeyboardShortcuts({ onHelp: openHelp });

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {desktop ? (
        <Box sx={{ width: DRAWER_WIDTH, flexShrink: 0 }}>
          <Box sx={{ position: "fixed", width: DRAWER_WIDTH, height: "100vh" }}>
            <Sidebar isAdmin={isAdmin} />
          </Box>
        </Box>
      ) : (
        <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} PaperProps={{ sx: { width: DRAWER_WIDTH, border: 0 } }}>
          <Sidebar isAdmin={isAdmin} onNavigate={() => setMobileOpen(false)} />
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar position="sticky" color="inherit"
                sx={{ backgroundColor: "rgba(255,255,255,0.86)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${BRAND.border}`, boxShadow: "none" }}>
          <Toolbar sx={{ gap: 1 }}>
            {!desktop && (
              <IconButton edge="start" aria-label="Abrir menú" onClick={() => setMobileOpen(true)}><MenuRoundedIcon /></IconButton>
            )}
            <Typography variant="subtitle1" color="text.secondary" sx={{ flexGrow: 1 }} noWrap>
              Sistema de Gestión de Reparaciones
            </Typography>
            <Tooltip title="Ayuda y atajos de teclado (?)">
              <IconButton aria-label="Ayuda" onClick={() => setHelpOpen(true)}><HelpOutlineRoundedIcon /></IconButton>
            </Tooltip>
            <UserMenu roles={roles} />
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, sm: 3, lg: 4 }, maxWidth: 1440, width: "100%", mx: "auto" }}>
          {children}
        </Box>
        <Footer />
      </Box>
      <HelpPanel open={helpOpen} onClose={() => setHelpOpen(false)} />
    </Box>
  );
}
