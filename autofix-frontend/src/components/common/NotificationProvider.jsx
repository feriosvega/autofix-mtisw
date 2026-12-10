import { createContext, useCallback, useContext, useState } from "react";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

const NotificationContext = createContext(() => {});

// Mensajes breves de confirmación/error que no interrumpen el trabajo (heurística 1: visibilidad del estado)
export function NotificationProvider({ children }) {
  const [message, setMessage] = useState(null);

  const notify = useCallback((text, severity = "success") => {
    setMessage({ text, severity, key: Date.now() });
  }, []);

  const close = (_event, reason) => {
    if (reason !== "clickaway") setMessage(null);
  };

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <Snackbar key={message?.key} open={Boolean(message)} autoHideDuration={5000} onClose={close}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        {message ? (
          <Alert onClose={close} severity={message.severity} variant="filled" sx={{ minWidth: 320 }} role="status">
            {message.text}
          </Alert>
        ) : undefined}
      </Snackbar>
    </NotificationContext.Provider>
  );
}

export const useNotify = () => useContext(NotificationContext);

