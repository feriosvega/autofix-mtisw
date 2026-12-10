// Ayuda contextual por pantalla (heurística 10: ayuda y documentación)
const HELP = [
  {
    match: "/home",
    title: "Panel de control",
    steps: [
      "Revise el resumen del taller: vehículos registrados, reparaciones en curso y monto facturado.",
      "Use los accesos rápidos para registrar un vehículo o una reparación.",
      "Desde el menú izquierdo puede ir a cualquier módulo en un clic.",
    ],
  },
  {
    match: "/vehicles",
    title: "Vehículos",
    steps: [
      "Todo vehículo que llega por primera vez al taller se registra una sola vez.",
      "La patente tiene 4 letras y 2 números (ej. ABCD12). No se puede repetir.",
      "Con el botón «Ingresar al taller» registra una reparación para ese vehículo.",
      "Use el buscador para encontrar un vehículo por patente, marca o modelo.",
    ],
  },
  {
    match: "/repairs/new",
    title: "Registrar una reparación",
    steps: [
      "1. Busque el vehículo por su patente (debe estar registrado previamente).",
      "2. Ingrese el kilometraje y la fecha y hora de ingreso al taller.",
      "3. Marque las reparaciones realizadas. El panel derecho muestra el monto referencial.",
      "4. Las fechas de salida y retiro se completan después, editando la reparación.",
      "5. Presione «Registrar reparación». El sistema calcula el costo total con recargos, descuentos e IVA.",
    ],
  },
  {
    match: "/repairs",
    title: "Historial de reparaciones",
    steps: [
      "Cada fila es un ingreso al taller. El estado indica si está en taller, listo para retiro o entregado.",
      "Use las pestañas para filtrar por estado y el buscador para encontrar una patente.",
      "Edite una reparación para registrar la salida del taller y el retiro del cliente.",
      "«Recalcular costo» actualiza el monto si cambiaron las fechas (por ejemplo, recargo por retraso).",
    ],
  },
  {
    match: "/bonuses",
    title: "Bonos TopCar",
    steps: [
      "Cada mes TopCar envía por correo los bonos disponibles para Toyota, Ford, Hyundai y Honda.",
      "Puede pegar el texto del correo y el sistema registra todos los bonos de una vez.",
      "Si vuelve a cargar una marca para el mismo mes, se reemplaza la cantidad anterior.",
    ],
  },
  {
    match: "/reports",
    title: "Reportes",
    steps: [
      "Elija un rango de fechas o use un atajo (Este mes, Últimos 3 meses, etc.).",
      "Presione «Generar reporte». Se consideran las reparaciones según su fecha de ingreso.",
      "Puede exportar el resultado a CSV (Excel) o imprimirlo.",
    ],
  },
];

export const helpFor = (pathname) => HELP.find((h) => pathname.startsWith(h.match)) || HELP[0];
