export const money = (value) =>
  value === null || value === undefined ? "-" : `$ ${Number(value).toLocaleString("es-CL")}`;

export const time = (value) => (value ? String(value).substring(0, 5) : "");

// Fecha ISO (yyyy-mm-dd) al formato chileno dd-mm-yyyy
export const formatDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = String(iso).split("-");
  return `${d}-${m}-${y}`;
};

export const dateTime = (date, hour) => (date ? `${formatDate(date)} ${time(hour)}`.trim() : "");

// Mensajes de error en lenguaje simple, indicando qué hacer (heurística 9)
const STATUS_MESSAGES = {
  401: "Su sesión expiró. Vuelva a iniciar sesión para continuar.",
  403: "Su perfil no tiene permiso para esta operación. Solicítela a un administrador.",
  404: "El registro solicitado ya no existe. Actualice la página.",
  409: "Otro usuario modificó este registro al mismo tiempo. Intente nuevamente.",
};

export const errorMessage = (error) => {
  const backendMessage = error?.response?.data?.message;
  if (backendMessage) return backendMessage;
  const status = error?.response?.status;
  if (STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];
  if (status >= 500) return "El servidor no pudo completar la operación. Intente nuevamente en unos minutos.";
  if (error?.message === "Network Error") return "No hay conexión con el servidor. Revise su conexión e intente nuevamente.";
  return error?.message || "Ocurrió un error inesperado.";
};

// Fechas en hora local (toISOString usa UTC: en Chile, después de las 21:00 daría el día siguiente)
export const localDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const firstDayOfMonth = () => {
  const d = new Date();
  return localDate(new Date(d.getFullYear(), d.getMonth(), 1));
};

export const today = () => localDate(new Date());

export const currentTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

// Atajos de rango para los reportes (heurística 7: flexibilidad y eficiencia de uso)
export const DATE_PRESETS = [
  { key: "month", label: "Este mes", range: () => [firstDayOfMonth(), today()] },
  {
    key: "lastMonth",
    label: "Mes anterior",
    range: () => {
      const d = new Date();
      return [localDate(new Date(d.getFullYear(), d.getMonth() - 1, 1)), localDate(new Date(d.getFullYear(), d.getMonth(), 0))];
    },
  },
  {
    key: "quarter",
    label: "Últimos 3 meses",
    range: () => {
      const d = new Date();
      return [localDate(new Date(d.getFullYear(), d.getMonth() - 2, 1)), today()];
    },
  },
  { key: "year", label: "Este año", range: () => [`${new Date().getFullYear()}-01-01`, today()] },
];

// Exporta filas a CSV (separador ";" para que Excel en español lo abra en columnas)
export const downloadCsv = (fileName, header, rows) => {
  const escape = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const content = [header, ...rows].map((r) => r.map(escape).join(";")).join("\n");
  const blob = new Blob([`﻿${content}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
};
