import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import httpClient from "../http-common";

// Muestra qué réplica del backend respondió: evidencia del balanceo de carga de Nginx
export default function Footer() {
  const [instance, setInstance] = useState("…");

  const refresh = () => {
    httpClient
      .get("/api/v1/public/instance")
      .then((r) => setInstance(r.data.instance))
      .catch(() => setInstance("sin conexión"));
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <Box component="footer" sx={{ py: 2, px: 3, display: "flex", justifyContent: "space-between", color: "text.secondary" }}>
      <Typography variant="caption">© {new Date().getFullYear()} AutoFix · Red de talleres</Typography>
      <Tooltip title="Clic para volver a consultar qué servidor respondió">
        <Typography variant="caption" component="button" onClick={refresh}
                    sx={{ border: 0, p: 0, background: "none", color: "inherit", cursor: "pointer", fontFamily: "inherit" }}>
          Servidor: {instance}
        </Typography>
      </Tooltip>
    </Box>
  );
}
