// Usuario de pruebas definido en el realm de Keycloak del proyecto (deployment/keycloak/autofix-realm.json).
// Se pueden sobrescribir con variables de entorno.
export const E2E_USER = process.env.E2E_USER || 'admin';
export const E2E_PASSWORD = process.env.E2E_PASSWORD || 'admin123';

// URLs del backend y de Keycloak usadas para preparar datos de prueba (sección Given)
export const API_URL = process.env.API_URL || 'http://localhost:8090';
export const KEYCLOAK_TOKEN_URL =
  process.env.KEYCLOAK_TOKEN_URL || 'http://localhost:8088/auth/realms/autofix-realm/protocol/openid-connect/token';
