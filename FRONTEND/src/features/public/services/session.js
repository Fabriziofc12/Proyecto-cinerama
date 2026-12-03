const key = 'cinerama.public.v1.session';

export function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(key) || localStorage.getItem(key) || 'null');
    if (!session) return null;
    if (
      typeof session.accessToken !== 'string' ||
      !session.accessToken ||
      !Number.isFinite(session.expiresAt) ||
      session.expiresAt <= Date.now()
    ) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession(user, remember = true) {
  const target = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  const previous = target.getItem(key);
  target.setItem(key, JSON.stringify(user));
  try {
    other.removeItem(key);
  } catch (error) {
    if (previous === null) target.removeItem(key);
    else target.setItem(key, previous);
    throw error;
  }
}

export function clearSession() {
  localStorage.removeItem(key);
  sessionStorage.removeItem(key);
}
