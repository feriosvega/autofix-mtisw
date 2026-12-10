-- Elimina los datos de las pruebas de rendimiento (período 2005 y vehículos "VZ...")
BEGIN;
DELETE FROM repair_details WHERE repair_id IN (SELECT id FROM repairs WHERE entry_date BETWEEN '2005-01-01' AND '2005-12-31');
DELETE FROM repairs WHERE entry_date BETWEEN '2005-01-01' AND '2005-12-31';
DELETE FROM vehicles v WHERE plate LIKE 'VZ%' AND NOT EXISTS (SELECT 1 FROM repairs r WHERE r.vehicle_id = v.id);
COMMIT;
