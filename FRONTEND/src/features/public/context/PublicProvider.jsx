import { useCallback, useEffect, useState } from 'react';
import { PublicContext } from './PublicContext';
import { readStorage } from '../services/storage';
import { readSession, saveSession, clearSession } from '../services/session';
import { loadPublicCatalog } from '../services/catalogApi';

export default function PublicProvider({ children }) {
  const [user, setUser] = useState(readSession);
  const [orders, setOrders] = useState(() => readStorage('orders', []));
  const [catalog, setCatalog] = useState({ movies: [], cinemas: [], shows: [] });
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const refreshCatalog = useCallback(() => {
    setCatalogLoading(true);
    setCatalogError('');
    loadPublicCatalog()
      .then(setCatalog)
      .catch((failure) =>
        setCatalogError(failure.message || 'No se pudo cargar la cartelera desde el servidor.'),
      )
      .finally(() => setCatalogLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    loadPublicCatalog()
      .then((value) => {
        if (active) setCatalog(value);
      })
      .catch((failure) => {
        if (active) {
          setCatalogError(failure.message || 'No se pudo cargar la cartelera desde el servidor.');
        }
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      setOrders(readStorage('orders', []));
      setUser(readSession());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const signIn = (value, remember = true) => {
    saveSession(value, remember);
    setUser(value);
  };
  const signOut = () => {
    clearSession();
    setUser(null);
  };
  const refreshOrders = () => setOrders(readStorage('orders', []));
  return (
    <PublicContext.Provider
      value={{
        user,
        signIn,
        signOut,
        orders,
        refreshOrders,
        ...catalog,
        catalogLoading,
        catalogError,
        refreshCatalog,
      }}
    >
      {children}
    </PublicContext.Provider>
  );
}
