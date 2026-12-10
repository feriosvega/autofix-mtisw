// Las mismas 11 reparaciones y tipos definidos en el enunciado (y en el backend)
export const REPAIR_NAMES = {
  1: "Reparaciones del Sistema de Frenos",
  2: "Servicio del Sistema de Refrigeración",
  3: "Reparaciones del Motor",
  4: "Reparaciones de la Transmisión",
  5: "Reparación del Sistema Eléctrico",
  6: "Reparaciones del Sistema de Escape",
  7: "Reparación de Neumáticos y Ruedas",
  8: "Reparaciones de la Suspensión y la Dirección",
  9: "Reparación del Sistema de Aire Acondicionado y Calefacción",
  10: "Reparaciones del Sistema de Combustible",
  11: "Reparación y Reemplazo del Parabrisas y Cristales",
};

// Tabla de precios del enunciado (pesos) por tipo de motor: se usa solo para mostrar un monto
// referencial mientras se registra la reparación. El cálculo oficial (HU3) lo hace el backend.
export const REPAIR_PRICES = {
  1: { GASOLINA: 120000, DIESEL: 120000, HIBRIDO: 180000, ELECTRICO: 220000 },
  2: { GASOLINA: 130000, DIESEL: 130000, HIBRIDO: 190000, ELECTRICO: 230000 },
  3: { GASOLINA: 350000, DIESEL: 450000, HIBRIDO: 700000, ELECTRICO: 800000 },
  4: { GASOLINA: 210000, DIESEL: 210000, HIBRIDO: 300000, ELECTRICO: 300000 },
  5: { GASOLINA: 150000, DIESEL: 150000, HIBRIDO: 200000, ELECTRICO: 250000 },
  6: { GASOLINA: 100000, DIESEL: 120000, HIBRIDO: 450000, ELECTRICO: 0 },
  7: { GASOLINA: 100000, DIESEL: 100000, HIBRIDO: 100000, ELECTRICO: 100000 },
  8: { GASOLINA: 180000, DIESEL: 180000, HIBRIDO: 210000, ELECTRICO: 250000 },
  9: { GASOLINA: 150000, DIESEL: 150000, HIBRIDO: 180000, ELECTRICO: 180000 },
  10: { GASOLINA: 130000, DIESEL: 140000, HIBRIDO: 220000, ELECTRICO: 0 },
  11: { GASOLINA: 80000, DIESEL: 80000, HIBRIDO: 80000, ELECTRICO: 80000 },
};

// Reparaciones no disponibles para motor eléctrico (precio 0 en la tabla)
export const NOT_FOR_ELECTRIC = [6, 10];

export const VEHICLE_TYPES = ["SEDAN", "HATCHBACK", "SUV", "PICKUP", "FURGONETA"];
export const ENGINE_TYPES = ["GASOLINA", "DIESEL", "HIBRIDO", "ELECTRICO"];
export const BONUS_BRANDS = ["Toyota", "Ford", "Hyundai", "Honda"];
export const COMMON_BRANDS = ["Toyota", "Kia", "Honda", "Ford", "Chevrolet", "Hyundai", "Nissan", "Mazda", "Suzuki", "Peugeot"];

export const LABELS = {
  SEDAN: "Sedán", HATCHBACK: "Hatchback", SUV: "SUV", PICKUP: "Pickup", FURGONETA: "Furgoneta",
  GASOLINA: "Gasolina", DIESEL: "Diésel", HIBRIDO: "Híbrido", ELECTRICO: "Eléctrico",
};

export const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

// Estado de una reparación según las fechas registradas en el historial
export const repairStatus = (repair) => {
  if (repair.pickupDate) return { key: "delivered", label: "Entregado", color: "success", variant: "filled" };
  if (repair.exitDate) return { key: "ready", label: "Listo para retiro", color: "warning", variant: "filled" };
  return { key: "workshop", label: "En taller", color: "info", variant: "outlined" };
};

// Patente chilena del enunciado: 4 letras y 2 números (ej. ABCD12)
export const PLATE_PATTERN = /^[A-Z]{4}\d{2}$/;
