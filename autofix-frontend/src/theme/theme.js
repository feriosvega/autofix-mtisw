import { alpha, createTheme } from "@mui/material/styles";
import { esES } from "@mui/material/locale";

// Identidad visual de AutoFix: azul marino (confianza, taller profesional) + naranja (acción, herramientas).
// Todos los componentes de MUI se personalizan aquí para mantener una apariencia consistente (heurística 4).
export const BRAND = {
  navy: "#0F1E3D",
  navyLight: "#1B2F5B",
  blue: "#2457D6",
  orange: "#F26B1D",
  surface: "#F3F5FA",
  border: "#E3E8F2",
  text: "#14213D",
  muted: "#5B6B88",
};

const theme = createTheme(
  {
    palette: {
      mode: "light",
      primary: { main: BRAND.blue, dark: "#1A42A8", light: "#5B83F0", contrastText: "#FFFFFF" },
      secondary: { main: BRAND.orange, dark: "#C9520F", light: "#FF9A5C", contrastText: "#FFFFFF" },
      success: { main: "#13955B" },
      warning: { main: "#D98A00" },
      error: { main: "#D03A3A" },
      info: { main: "#0E86C7" },
      background: { default: BRAND.surface, paper: "#FFFFFF" },
      text: { primary: BRAND.text, secondary: BRAND.muted },
      divider: BRAND.border,
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontWeight: 800 },
      h2: { fontWeight: 800 },
      h3: { fontWeight: 800, letterSpacing: "-0.02em" },
      h4: { fontWeight: 800, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700, letterSpacing: "-0.01em" },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 700, letterSpacing: "0.02em" },
      button: { fontWeight: 600, textTransform: "none", letterSpacing: 0 },
      overline: { fontWeight: 700, letterSpacing: "0.08em" },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: BRAND.surface },
          "::selection": { backgroundColor: alpha(BRAND.blue, 0.18) },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 10, paddingInline: 16, minHeight: 40 },
          sizeSmall: { minHeight: 32, paddingInline: 12 },
          containedSecondary: { boxShadow: `0 6px 16px ${alpha(BRAND.orange, 0.28)}` },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: "none" },
          outlined: { borderColor: BRAND.border },
        },
      },
      MuiCard: {
        defaultProps: { variant: "outlined" },
        styleOverrides: {
          root: { borderRadius: 16, borderColor: BRAND.border, boxShadow: "0 1px 2px rgba(15, 30, 61, 0.04)" },
        },
      },
      MuiCardHeader: {
        styleOverrides: {
          root: { paddingBottom: 0 },
          title: { fontSize: "1.05rem", fontWeight: 700 },
          subheader: { fontSize: "0.85rem" },
        },
      },
      MuiTextField: { defaultProps: { fullWidth: true } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: "#FFFFFF",
            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: alpha(BRAND.blue, 0.5) },
          },
          notchedOutline: { borderColor: "#CDD5E3" },
        },
      },
      MuiInputLabel: { styleOverrides: { root: { fontWeight: 500 } } },
      MuiTableHead: {
        styleOverrides: {
          root: {
            "& .MuiTableCell-head": {
              backgroundColor: "#F7F9FD",
              color: BRAND.muted,
              fontWeight: 700,
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              whiteSpace: "nowrap",
              borderBottom: `1px solid ${BRAND.border}`,
            },
          },
        },
      },
      MuiTableCell: { styleOverrides: { root: { borderBottomColor: BRAND.border } } },
      MuiTableRow: {
        styleOverrides: {
          root: { "&.MuiTableRow-hover:hover": { backgroundColor: alpha(BRAND.blue, 0.04) } },
        },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 600, borderRadius: 8 }, sizeSmall: { height: 24 } },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
        styleOverrides: { tooltip: { backgroundColor: BRAND.navy, fontSize: "0.78rem", padding: "6px 10px" } },
      },
      MuiAlert: { styleOverrides: { root: { borderRadius: 12, alignItems: "center" } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 18 } } },
      MuiListItemButton: { styleOverrides: { root: { borderRadius: 10 } } },
      MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, minHeight: 44 } } },
      MuiTabs: { styleOverrides: { root: { minHeight: 44 } } },
    },
  },
  esES
);

export default theme;
