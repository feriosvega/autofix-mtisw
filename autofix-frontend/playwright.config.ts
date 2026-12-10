import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas funcionales (criterios de aceptación HU2 y HU5) automatizadas con Playwright.
 * Requiere la aplicación corriendo: frontend (npm run dev, puerto 5173), backend (8090) y Keycloak.
 *   npx playwright test            -> ejecuta todas las pruebas
 *   npx playwright test --ui       -> modo interactivo paso a paso
 *   npx playwright show-report     -> reporte HTML (http://localhost:9323)
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:5173',
    locale: 'es-CL',
    timezoneId: 'America/Santiago',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Inicia sesión una vez en Keycloak y guarda la sesión para el resto de las pruebas
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/admin.json' },
      dependencies: ['setup'],
    },
  ],
});
