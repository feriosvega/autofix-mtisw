import { test, expect } from '@playwright/test';
import { createRepair, createVehicle, getToken, isoDate, parseMoney } from './support/api';

// HU2 - Registro de reparaciones
// Como recepcionista del taller, quiero registrar el ingreso de un vehículo con las reparaciones realizadas
// y luego su salida y retiro, para mantener el historial de reparaciones y conocer el costo total.

test.describe('HU2 - Registro de reparaciones', () => {

  test('CA-01 - Registrar una reparación con datos válidos', async ({ page, request }) => {
    // Given: existe un vehículo registrado (Toyota Corolla, gasolina) y el usuario está en el historial de reparaciones
    const token = await getToken(request);
    const vehicle = await createVehicle(request, token, { brand: 'Toyota', model: 'Corolla', engineType: 'GASOLINA' });
    await page.goto('/home');
    await page.getByRole('navigation', { name: 'Menú principal' }).getByRole('link', { name: 'Reparaciones' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Reparaciones' })).toBeVisible();

    // When: registra una reparación indicando vehículo, kilometraje, fecha/hora de ingreso y dos reparaciones
    await page.getByRole('link', { name: 'Registrar reparación' }).first().click();
    await page.getByRole('combobox', { name: 'Vehículo' }).fill(vehicle.plate);
    await page.getByRole('option', { name: new RegExp(vehicle.plate) }).click();
    await page.getByRole('spinbutton', { name: 'Kilometraje' }).fill('15000');
    await page.getByLabel('Fecha de ingreso').fill(isoDate(new Date()));
    await page.getByLabel('Hora de ingreso').fill('10:30');
    await page.getByRole('checkbox', { name: /^1\. Reparaciones del Sistema de Frenos/ }).check();
    await page.getByRole('checkbox', { name: /^7\. Reparación de Neumáticos y Ruedas/ }).check();
    await expect(page.getByText('$ 220.000')).toBeVisible(); // monto referencial: 120.000 + 100.000
    await page.getByRole('button', { name: 'Registrar reparación' }).click();

    // Then: el sistema guarda la reparación, muestra su detalle con el costo total calculado
    // y la reparación aparece en el historial con estado "En taller"
    await expect(page).toHaveURL(/\/repairs\/\d+$/);
    await expect(page.getByRole('heading', { level: 1, name: `Reparación ${vehicle.plate}` })).toBeVisible();
    await expect(page.getByText('1. Reparaciones del Sistema de Frenos')).toBeVisible();
    await expect(page.getByText('7. Reparación de Neumáticos y Ruedas')).toBeVisible();
    const total = parseMoney(await page.getByLabel('Costo total').innerText());
    expect(total).toBeGreaterThan(0);

    await page.getByRole('navigation', { name: 'Menú principal' }).getByRole('link', { name: 'Reparaciones' }).click();
    await page.getByRole('textbox', { name: 'Buscar reparación por patente' }).fill(vehicle.plate);
    const row = page.getByRole('row', { name: new RegExp(vehicle.plate) });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText('En taller');
  });

  test('CA-02 - Impedir el registro si faltan datos obligatorios', async ({ page }) => {
    // Given: el usuario está en el formulario de registro de reparaciones
    await page.goto('/repairs');
    await page.getByRole('link', { name: 'Registrar reparación' }).first().click();
    await expect(page.getByRole('heading', { level: 1, name: 'Registrar reparación' })).toBeVisible();

    // When: intenta registrar sin seleccionar vehículo, sin kilometraje y sin reparaciones
    await page.getByRole('button', { name: 'Registrar reparación' }).click();

    // Then: el sistema no registra la reparación y explica qué campos debe completar
    await expect(page.getByRole('alert')).toContainText('Revise los campos marcados');
    await expect(page.getByText('Seleccione el vehículo que ingresa al taller')).toBeVisible();
    await expect(page.getByText('Ingrese el kilometraje como un número entero mayor o igual a 0')).toBeVisible();
    await expect(page.getByText('Seleccione al menos una reparación realizada')).toBeVisible();
    await expect(page).toHaveURL(/\/repairs\/new$/);
  });

  test('CA-03 - Registrar la salida del taller y el retiro del vehículo', async ({ page, request }) => {
    // Given: existe una reparación registrada hoy a las 08:00 cuyo vehículo sigue "En taller"
    const token = await getToken(request);
    const vehicle = await createVehicle(request, token, { brand: 'Kia', model: 'Rio', engineType: 'GASOLINA' });
    const today = isoDate(new Date());
    await createRepair(request, token, { vehicleId: vehicle.id, entryDate: today, entryTime: '08:00', details: [{ repairType: 5 }] });
    await page.goto('/repairs');
    await page.getByRole('textbox', { name: 'Buscar reparación por patente' }).fill(vehicle.plate);
    await expect(page.getByRole('row', { name: new RegExp(vehicle.plate) })).toContainText('En taller');

    // When: edita la reparación e ingresa la fecha/hora de salida del taller y de retiro del cliente
    await page.getByRole('button', { name: `Editar reparación ${vehicle.plate}` }).click();
    await page.getByLabel('Fecha de salida del taller').fill(today);
    await page.getByLabel('Hora de salida del taller').fill('18:00');
    await page.getByLabel('Fecha de retiro del cliente').fill(today);
    await page.getByLabel('Hora de retiro del cliente').fill('19:30');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();

    // Then: el historial de la reparación queda con la salida y el retiro registrados y el estado "Entregado"
    await expect(page).toHaveURL(/\/repairs\/\d+$/);
    const [y, m, d] = today.split('-');
    await expect(page.getByText(`${d}-${m}-${y} 18:00`)).toBeVisible();
    await expect(page.getByText(`${d}-${m}-${y} 19:30`)).toBeVisible();
    await expect(page.getByText('Entregado')).toBeVisible();

    await page.goto('/repairs');
    await page.getByRole('textbox', { name: 'Buscar reparación por patente' }).fill(vehicle.plate);
    await expect(page.getByRole('row', { name: new RegExp(vehicle.plate) })).toContainText('Entregado');
  });
});
