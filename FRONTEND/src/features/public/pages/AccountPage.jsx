import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { usePublic } from '../context/PublicContext';
import { getMyReservations, reservationToOrder } from '../services/backendBooking';
import { dateLabel, money } from '../utils/format';
import EmptyState from '../components/EmptyState';
import Poster from '../components/Poster';

export default function AccountPage() {
  const { user, orders, movies, shows, signOut } = usePublic();
  const [accountData, setAccountData] = useState(null);

  useEffect(() => {
    if (!user) return undefined;

    let active = true;
    getMyReservations()
      .then((reservations) => {
        if (active) {
          setAccountData({
            userId: user.id,
            orders: reservations.map((reservation) =>
              reservationToOrder(reservation, { movies, shows, user }),
            ),
          });
        }
      })
      .catch((failure) => {
        if (active) {
          setAccountData({
            userId: user.id,
            orders: [],
            error: failure.message || 'No se pudieron cargar tus reservas.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [user, movies, shows]);

  const userAccountData = user && accountData?.userId === user.id ? accountData : null;
  const loading = Boolean(user) && !userAccountData;
  const error = userAccountData?.error || '';
  const ownOrders = user
    ? userAccountData?.orders || []
    : orders.filter((order) => !order.customer.accountEmail);
  return (
    <section className="pub-section pub-page">
      <div className="pub-section-heading">
        <div>
          <span className="pub-eyebrow">Tu cuenta</span>
          <h1>{user ? `Hola, ${user.name.split(' ')[0]}.` : 'Tus reservas de invitado.'}</h1>
        </div>
        {user ? (
          <button className="pub-button pub-secondary" onClick={signOut}>
            <LogOut size={17} /> Cerrar sesión
          </button>
        ) : (
          <Link className="pub-button" to="/web/login">
            Iniciar sesión
          </Link>
        )}
      </div>
      <p className="pub-lead">
        {user
          ? 'Tus reservas se consultan desde tu cuenta en el servidor.'
          : 'Comprobantes de invitado guardados en este navegador.'}
      </p>
      {['admin', 'operario'].includes(user?.role) && (
        <Link className="pub-text-link" to={user.role === 'admin' ? '/dashboard' : '/tickets'}>
          {user.role === 'admin' ? 'Abrir panel de administración' : 'Abrir taquilla'} →
        </Link>
      )}
      <h2 className="pub-space-top">Mis entradas</h2>
      {error && (
        <p className="pub-error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status">Cargando tus reservas…</p>
      ) : ownOrders.length ? (
        <div className="pub-orders">
          {ownOrders.map((order) => (
            <article className="pub-order" key={order.id}>
              <Poster src={order.poster} title={order.movieTitle} />
              <div>
                <span className="pub-eyebrow">{order.id}</span>
                <h3>{order.movieTitle}</h3>
                <p>
                  {order.cinemaName} · {dateLabel(order.show.date)} · {order.show.time}
                </p>
                <p>
                  Butacas: {order.seats.join(', ')} · {money(order.total)}
                </p>
                <Link
                  className="pub-text-link"
                  to={`/web/comprobante/${order.id}`}
                  state={{ order }}
                >
                  Ver comprobante →
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Tu próxima historia está por comenzar"
          action={
            <Link className="pub-button" to="/web/peliculas">
              Explorar cartelera
            </Link>
          }
        >
          Aquí aparecerán las reservas que completes.
        </EmptyState>
      )}
    </section>
  );
}
