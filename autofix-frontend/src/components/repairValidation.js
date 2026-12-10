// Reglas del formulario de reparaciones (HU2). Se validan antes de enviar para prevenir errores (heurística 5)
const dateTimeOf = (date, time) => (date ? `${date}T${time || "00:00"}` : null);

export const validateRepair = (repair) => {
  const errors = {};
  if (!repair.vehicleId) errors.vehicleId = "Seleccione el vehículo que ingresa al taller";
  const mileage = Number(repair.mileage);
  if (repair.mileage === "" || !Number.isInteger(mileage) || mileage < 0) {
    errors.mileage = "Ingrese el kilometraje como un número entero mayor o igual a 0";
  }
  if (!repair.entryDate) errors.entryDate = "Indique la fecha de ingreso";
  if (!repair.entryTime) errors.entryTime = "Indique la hora de ingreso";
  if (repair.details.length === 0) errors.details = "Seleccione al menos una reparación realizada";

  const entry = dateTimeOf(repair.entryDate, repair.entryTime);
  const exit = dateTimeOf(repair.exitDate, repair.exitTime);
  const pickup = dateTimeOf(repair.pickupDate, repair.pickupTime);
  if (repair.exitDate && !repair.exitTime) errors.exitTime = "Indique la hora de salida";
  if (exit && entry && exit < entry) errors.exitDate = "La salida no puede ser anterior al ingreso";
  if (repair.pickupDate && !repair.pickupTime) errors.pickupTime = "Indique la hora de retiro";
  if (pickup && !exit) errors.pickupDate = "Registre primero la salida del taller";
  if (pickup && exit && pickup < exit) errors.pickupDate = "El retiro no puede ser anterior a la salida";
  return errors;
};
