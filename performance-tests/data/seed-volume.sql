-- Carga de datos para las pruebas de rendimiento (HU5 - R2).
-- Deja EXACTAMENTE :n reparaciones en el período 2005 (el que consultan los scripts de k6),
-- repartidas entre 200 vehículos de prueba (patentes "VZ...") de los 5 tipos y 4 motores.
-- Uso: psql -U postgres -d autofix -v n=1000 -f seed-volume.sql
BEGIN;

INSERT INTO vehicles (brand, engine_type, manufacture_year, model, plate, seats, vehicle_type)
SELECT (ARRAY['Toyota','Kia','Honda','Ford','Chevrolet','Hyundai'])[1 + g % 6],
       (ARRAY['GASOLINA','DIESEL','HIBRIDO','ELECTRICO'])[1 + g % 4],
       1995 + g % 10, 'Prueba ' || g,
       'VZ' || chr(65 + g / 100) || 'A' || lpad((g % 100)::text, 2, '0'),
       5, (ARRAY['SEDAN','HATCHBACK','SUV','PICKUP','FURGONETA'])[1 + g % 5]
FROM generate_series(0, 199) AS g
ON CONFLICT (plate) DO NOTHING;

DELETE FROM repair_details WHERE repair_id IN (SELECT id FROM repairs WHERE entry_date BETWEEN '2005-01-01' AND '2005-12-31');
DELETE FROM repairs WHERE entry_date BETWEEN '2005-01-01' AND '2005-12-31';

WITH v AS (
  SELECT id, (row_number() OVER (ORDER BY id) - 1) AS rn FROM vehicles WHERE plate LIKE 'VZ%'
), ins AS (
  INSERT INTO repairs (vehicle_id, entry_date, entry_time, exit_date, exit_time, pickup_date, pickup_time, mileage,
                       apply_bonus, repairs_amount, mileage_surcharge, age_surcharge, late_surcharge,
                       repairs_count_discount, day_discount, bonus_discount, subtotal, iva, total_amount)
  SELECT v.id, DATE '2005-01-01' + (i % 365), TIME '09:00', DATE '2005-01-01' + (i % 365), TIME '17:00',
         DATE '2005-01-01' + (i % 365), TIME '18:00', 10000 + (i % 50000),
         false, 250000, 0, 0, 0, 0, 0, 0, 250000, 47500, 297500
  FROM generate_series(1, :n) AS i JOIN v ON v.rn = i % 200
  RETURNING id
)
INSERT INTO repair_details (price, repair_type, repair_id)
SELECT 150000, 1 + (id % 11), id FROM ins
UNION ALL
SELECT 100000, 1 + ((id + 5) % 11), id FROM ins;

COMMIT;

SELECT count(*) AS reparaciones_en_2005 FROM repairs WHERE entry_date BETWEEN '2005-01-01' AND '2005-12-31';
