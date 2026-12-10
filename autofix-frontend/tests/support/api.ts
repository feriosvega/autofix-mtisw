import { APIRequestContext, expect } from '@playwright/test';
import { API_URL, E2E_PASSWORD, E2E_USER, KEYCLOAK_TOKEN_URL } from './config';

// Utilidades para la sección "Given": dejan el sistema en el estado inicial que exige cada criterio,
// llamando directamente a la API del backend (más rápido y estable que hacerlo por la interfaz).

export type Vehicle = { id: number; plate: string; brand: string; model: string };
export type Repair = { id: number; totalAmount: number };

export async function getToken(request: APIRequestContext): Promise<string> {
  const response = await request.post(KEYCLOAK_TOKEN_URL, {
    form: { grant_type: 'password', client_id: 'autofix-frontend', username: E2E_USER, password: E2E_PASSWORD },
  });
  expect(response.ok()).toBeTruthy();
  return (await response.json()).access_token;
}

// Patente única con el formato del enunciado: 4 letras y 2 números
export function randomPlate(): string {
  const letters = 'BCDFGHJKLPRSTVWXYZ';
  let plate = '';
  for (let i = 0; i < 4; i++) plate += letters[Math.floor(Math.random() * letters.length)];
  return plate + String(Math.floor(Math.random() * 100)).padStart(2, '0');
}

export async function createVehicle(request: APIRequestContext, token: string, data: Partial<Vehicle> & Record<string, unknown> = {}): Promise<Vehicle> {
  const response = await request.post(`${API_URL}/api/v1/vehicles/`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      plate: randomPlate(), brand: 'Toyota', model: 'Corolla', vehicleType: 'SEDAN',
      manufactureYear: 2018, engineType: 'GASOLINA', seats: 5, ...data,
    },
  });
  expect(response.ok()).toBeTruthy();
  return response.json();
}

export async function createRepair(request: APIRequestContext, token: string, data: Record<string, unknown>): Promise<Repair> {
  const response = await request.post(`${API_URL}/api/v1/repairs/`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { mileage: 10000, applyBonus: false, entryTime: '10:00', ...data },
  });
  expect(response.ok()).toBeTruthy();
  return response.json();
}

// Fecha local yyyy-mm-dd
export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Monto "$ 1.234.567" -> 1234567
export function parseMoney(text: string): number {
  return Number(text.replace(/[^\d]/g, ''));
}
