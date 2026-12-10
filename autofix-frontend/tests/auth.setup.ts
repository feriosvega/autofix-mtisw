import { test as setup, expect } from '@playwright/test';
import { E2E_PASSWORD, E2E_USER } from './support/config';

const authFile = 'playwright/.auth/admin.json';

// Inicio de sesión en Keycloak (login-required). La sesión queda guardada y la reutilizan todas las pruebas.
setup('iniciar sesión como administrador', async ({ page }) => {
  await page.goto('/');
  await page.locator('#username').fill(E2E_USER);
  await page.locator('#password').fill(E2E_PASSWORD);
  await page.locator('#kc-login').click();

  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hola');
  await page.context().storageState({ path: authFile });
});
