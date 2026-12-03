import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getApi } from '../src/features/public/services/api.js';
import { login, register } from '../src/features/public/services/authApi.js';

const originalFetch = globalThis.fetch;
const originalSessionStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalSessionStorage) {
    Object.defineProperty(globalThis, 'sessionStorage', originalSessionStorage);
  } else {
    delete globalThis.sessionStorage;
  }
  if (originalLocalStorage) {
    Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
  } else {
    delete globalThis.localStorage;
  }
});

function authResponse(role = 'CLIENTE') {
  return new Response(
    JSON.stringify({
      accessToken: 'signed.jwt.token',
      tokenType: 'Bearer',
      expiresIn: 3600,
      usuario: {
        id: 17,
        nombreCompleto: 'Cliente de prueba',
        correoElectronico: 'cliente@example.test',
        rol: role,
      },
    }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  );
}

test('el inicio de sesión envía las credenciales manuales y normaliza la sesión JWT', async () => {
  let submitted;
  globalThis.fetch = async (url, options) => {
    submitted = { url, options };
    return authResponse();
  };

  const session = await login(' Cliente@Example.Test ', 'Password123');

  assert.equal(submitted.url, '/api/auth/login');
  assert.deepEqual(JSON.parse(submitted.options.body), {
    correoElectronico: 'cliente@example.test',
    contrasena: 'Password123',
  });
  const { expiresAt, ...sessionUser } = session;
  assert.deepEqual(sessionUser, {
    id: 17,
    name: 'Cliente de prueba',
    email: 'cliente@example.test',
    role: 'cliente',
    accessToken: 'signed.jwt.token',
  });
  assert.ok(expiresAt > Date.now());
});

test('el registro público no permite elegir el rol del usuario', async () => {
  let submitted;
  globalThis.fetch = async (url, options) => {
    submitted = { url, options };
    return authResponse();
  };

  await register({
    name: ' Cliente de prueba ',
    email: ' CLIENTE@example.test ',
    password: 'Password123',
  });

  assert.equal(submitted.url, '/api/auth/register');
  assert.deepEqual(JSON.parse(submitted.options.body), {
    nombreCompleto: 'Cliente de prueba',
    correoElectronico: 'cliente@example.test',
    contrasena: 'Password123',
  });
});

test('las solicitudes API autenticadas incluyen el token de la sesión guardada', async () => {
  const savedSession = JSON.stringify({
    accessToken: 'signed.jwt.token',
    expiresAt: Date.now() + 3600 * 1000,
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: () => savedSession },
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null },
  });
  let requestHeaders;
  globalThis.fetch = async (_url, options) => {
    requestHeaders = options.headers;
    return new Response('{}', { status: 200 });
  };

  await getApi('/auth/me');

  assert.equal(requestHeaders.Authorization, 'Bearer signed.jwt.token');
});
