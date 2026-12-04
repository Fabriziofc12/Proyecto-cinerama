import { readSession } from './session.js';

async function request(path, options = {}) {
  const { headers: requestHeaders, ...requestOptions } = options;
  const headers = {
    ...(requestOptions.body ? { 'Content-Type': 'application/json' } : {}),
    ...requestHeaders,
  };
  const accessToken = readSession()?.accessToken;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const apiBase = (typeof import.meta !== 'undefined' ? import.meta?.env?.VITE_API_URL : undefined)
                  ?? (typeof globalThis !== 'undefined' ? globalThis.process?.env?.VITE_API_URL : undefined)
                  ?? '';
  const response = await fetch(`${apiBase}/api${path}`, { ...requestOptions, headers });

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof body === 'object' && body !== null && body.message
        ? body.message
        : `La API respondió con el estado ${response.status}.`;
    throw new Error(message);
  }

  return body;
}

export const getApi = (path) => request(path);

export const postApi = (path, body) =>
  request(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
