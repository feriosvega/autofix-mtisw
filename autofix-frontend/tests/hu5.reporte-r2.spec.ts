import { test, expect, Page } from '@playwright/test';
import { createRepair, createVehicle, getToken, isoDate, parseMoney } from './support/api';

// HU5 - Implementar R2
// Como administrador del taller, quiero ver para un rango de fechas las 11 reparaciones versus el tipo de vehículo
// (número de vehículos y monto), ordenadas de mayor a menor monto y con totales, para analizar el negocio.

// Día histórico al azar (2010-2016) exclusivo de esta ejecución, para que los montos esperados sean exactos
const reportDay = isoDate(new Date(2010 + Math.floor(Math.random() * 7), Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28)));

async function generateR2(page: Page, from: string, to: string) {
  await page.goto('/home');
  await page.getByRole('navigation', { name: 'Menú principal' }).getByRole('link', { name: 'R2 · Por tipo de vehículo' }).click();
  await page.getByLabel('Desde').fill(from);
  await page.getByLabel('Hasta').fill(to);
  await page.getByRole('button', { name: 'Generar reporte' }).click();
}

test.describe('HU5 - Reporte R2: reparaciones vs tipo de vehículo', () => {

  test.beforeAll(async ({ request }) => {
    // Given (común): en el día del reporte se repararon un SUV a gasolina (motor + neumáticos)
    // y un sedán diésel (motor). Precios del enunciado: motor gasolina 350.000, motor diésel 450.000, neumáticos 100.000
    const token = await getToken(request);
    const suv = await createVehicle(request, token, { vehicleType: 'SUV', engineType: 'GASOLINA', brand: 'Kia', model: 'Sportage', manufactureYear: 2008 });
    const sedan = await createVehicle(request, token, { vehicleType: 'SEDAN', engineType: 'DIESEL', brand: 'Chevrolet', model: 'Cruze', manufactureYear: 2008 });
    await createRepair(request, token, { vehicleId: suv.id, entryDate: reportDay, details: [{ repairType: 3 }, { repairType: 7 }] });
    await createRepair(request, token, { vehicleId: sedan.id, entryDate: reportDay, details: [{ repairType: 3 }] });
  });

  test('CA-04 - Mostrar las 11 reparaciones por tipo de vehículo con cantidad y monto', async ({ page }) => {
    // Given: existen reparaciones registradas en el día del reporte (beforeAll) y el usuario es administrador

    // When: genera el reporte R2 para ese día
    await generateR2(page, reportDay, reportDay);

    // Then: el reporte muestra una columna por tipo de vehículo, las 11 reparaciones más la fila de totales,
    // y cada celda indica el número de vehículos y el monto total
    const table = page.getByRole('table', { name: 'Reporte R2' });
    await expect(table).toBeVisible();
    await expect(table.locator('thead th')).toHaveText(['Reparación', 'Sedán', 'Hatchback', 'SUV', 'Pickup', 'Furgoneta', 'Total']);
    await expect(table.locator('tbody tr')).toHaveCount(12);

    const motor = table.getByRole('row', { name: /3\. Reparaciones del Motor/ });
    const cells = motor.locator('td');
    await expect(cells.nth(1)).toHaveText('1 veh.$ 450.000');   // Sedán diésel
    await expect(cells.nth(3)).toHaveText('1 veh.$ 350.000');   // SUV gasolina
    await expect(cells.nth(6)).toHaveText('2 veh.$ 800.000');   // Total de la fila
    const tires = table.getByRole('row', { name: /7\. Reparación de Neumáticos y Ruedas/ });
    await expect(tires.locator('td').nth(3)).toHaveText('1 veh.$ 100.000');
  });

  test('CA-05 - Ordenar de mayor a menor monto y totalizar filas y columnas', async ({ page }) => {
    // Given: existen reparaciones registradas en el día del reporte (beforeAll)

    // When: genera el reporte R2 para ese día
    await generateR2(page, reportDay, reportDay);

    // Then: las filas están ordenadas por monto total descendente y los totales cuadran
    const table = page.getByRole('table', { name: 'Reporte R2' });
    const rows = table.locator('tbody tr');
    await expect(rows).toHaveCount(12);
    const amounts: number[][] = [];
    for (let i = 0; i < 12; i++) {
      const texts = await rows.nth(i).locator('td').allInnerTexts();
      amounts.push(texts.slice(1).map((t) => parseMoney(t.split('\n').pop() || '0')));
    }
    const repairRows = amounts.slice(0, 11);
    const totalRow = amounts[11];

    const rowTotals = repairRows.map((r) => r[5]);
    expect(rowTotals).toEqual([...rowTotals].sort((a, b) => b - a));                 // orden descendente
    await expect(rows.first()).toContainText('3. Reparaciones del Motor');             // la de mayor monto
    for (let c = 0; c < 5; c++) {
      expect(totalRow[c]).toBe(repairRows.reduce((sum, r) => sum + r[c], 0));          // total por columna
    }
    expect(totalRow[5]).toBe(rowTotals.reduce((a, b) => a + b, 0));                    // total general
    expect(totalRow[5]).toBe(900000);
  });

  test('CA-06 - Rechazar un rango de fechas inválido', async ({ page }) => {
    // Given: el administrador está en el reporte R2

    // When: ingresa una fecha "Desde" posterior a la fecha "Hasta" y genera el reporte
    await generateR2(page, '2016-12-31', '2016-01-01');

    // Then: el sistema informa el error, no muestra ningún reporte y mantiene la indicación inicial
    await expect(page.getByRole('alert')).toHaveText('La fecha «Desde» no puede ser posterior a la fecha «Hasta».');
    await expect(page.getByRole('table', { name: 'Reporte R2' })).toHaveCount(0);
    await expect(page.getByText('Seleccione un rango de fechas')).toBeVisible();
  });
});
