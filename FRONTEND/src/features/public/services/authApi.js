import { postApi } from './api.js';

function toSession(response) {
  const { accessToken, expiresIn, usuario } = response ?? {};
  if (
    typeof accessToken !== 'string' ||
    !accessToken ||
    !Number.isFinite(expiresIn) ||
    expiresIn <= 0 ||
    !usuario ||
    typeof usuario.rol !== 'string'
  ) {
    throw new Error('El servidor devolvió una respuesta de autenticación inválida.');
  }

  return {
    id: usuario.id,
    name: usuario.nombreCompleto,
    email: usuario.correoElectronico,
    role: usuario.rol.toLowerCase(),
    accessToken,
    expiresAt: Date.now() + expiresIn * 1000,
  };
}

export async function login(email, password) {
  const response = await postApi('/auth/login', {
    correoElectronico: email.trim().toLowerCase(),
    contrasena: password,
  });
  return toSession(response);
}

export async function register({ name, email, password }) {
  const response = await postApi('/auth/register', {
    nombreCompleto: name.trim(),
    correoElectronico: email.trim().toLowerCase(),
    contrasena: password,
  });
  return toSession(response);
}
