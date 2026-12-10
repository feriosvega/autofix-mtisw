import { useState } from "react";
import { useKeycloak } from "@react-keycloak/web";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import { BRAND } from "../theme/theme";

const roleLabel = (roles) => {
  if (roles.includes("ADMIN")) return "Administrador";
  if (roles.includes("USER")) return "Operador";
  return "Sin rol";
};

export default function UserMenu({ roles }) {
  const { keycloak } = useKeycloak();
  const [anchor, setAnchor] = useState(null);
  const username = keycloak.tokenParsed?.preferred_username || "usuario";
  const role = roleLabel(roles);

  const logout = () => {
    keycloak.logout({ redirectUri: window.location.origin }).catch(() => window.location.reload());
  };

  return (
    <>
      <Button color="inherit" onClick={(e) => setAnchor(e.currentTarget)} aria-label="Menú de usuario"
              endIcon={<KeyboardArrowDownRoundedIcon />} sx={{ pl: 1 }}>
        <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: BRAND.navyLight, fontSize: "0.9rem" }}>
          {username.charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={{ textAlign: "left", display: { xs: "none", sm: "block" } }}>
          <Typography variant="body2" fontWeight={700} lineHeight={1.2}>{username}</Typography>
          <Typography variant="caption" color="text.secondary" lineHeight={1.2}>{role}</Typography>
        </Box>
      </Button>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
        <Box sx={{ px: 2, py: 1.5, minWidth: 220 }}>
          <Typography fontWeight={700}>{username}</Typography>
          <Chip size="small" label={role} color={roles.includes("ADMIN") ? "secondary" : "default"} sx={{ mt: 0.5 }} />
        </Box>
        <Divider />
        <MenuItem onClick={logout}>
          <ListItemIcon><LogoutRoundedIcon fontSize="small" /></ListItemIcon>
          Cerrar sesión
        </MenuItem>
      </Menu>
    </>
  );
}
