import SpaceDashboardRoundedIcon from "@mui/icons-material/SpaceDashboardRounded";
import DirectionsCarFilledRoundedIcon from "@mui/icons-material/DirectionsCarFilledRounded";
import BuildCircleRoundedIcon from "@mui/icons-material/BuildCircleRounded";
import CardGiftcardRoundedIcon from "@mui/icons-material/CardGiftcardRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import TableChartRoundedIcon from "@mui/icons-material/TableChartRounded";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import EvStationRoundedIcon from "@mui/icons-material/EvStationRounded";

// Menú principal: el usuario solo ve las opciones permitidas para su rol (USER: HU1..HU4; ADMIN: todo)
export const NAV_SECTIONS = [
  {
    title: "General",
    items: [{ label: "Panel de control", path: "/home", icon: <SpaceDashboardRoundedIcon />, shortcut: "I" }],
  },
  {
    title: "Taller",
    items: [
      { label: "Vehículos", path: "/vehicles", icon: <DirectionsCarFilledRoundedIcon />, shortcut: "V" },
      { label: "Reparaciones", path: "/repairs", icon: <BuildCircleRoundedIcon />, shortcut: "R" },
      { label: "Bonos TopCar", path: "/bonuses", icon: <CardGiftcardRoundedIcon />, admin: true },
    ],
  },
  {
    title: "Reportes",
    items: [
      { label: "R1 · Costos por vehículo", path: "/reports/r1", icon: <ReceiptLongRoundedIcon /> },
      { label: "R2 · Por tipo de vehículo", path: "/reports/r2", icon: <TableChartRoundedIcon />, admin: true },
      { label: "R3 · Tiempos de reparación", path: "/reports/r3", icon: <TimerRoundedIcon />, admin: true },
      { label: "R4 · Por tipo de motor", path: "/reports/r4", icon: <EvStationRoundedIcon />, admin: true },
    ],
  },
];
