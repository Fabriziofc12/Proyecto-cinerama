import BookingProgress from '../components/BookingProgress';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { usePublic } from '../context/PublicContext';
import { occupiedSeats, validateSeats } from '../services/demoBooking';
import { createReservation, getSeatsForShow } from '../services/backendBooking';
import { readStorage, writeStorage } from '../services/storage';
import { bookingTotal } from '../utils/pricing';
import { hasStarted } from '../utils/format';
import SeatMap from '../components/SeatMap';
import BookingSummary from '../components/BookingSummary';
import PaymentForm from '../components/PaymentForm';
import EmptyState from '../components/EmptyState';
import SeatSelectionSummary from '../components/SeatSelectionSummary';

function BookingFlow({ show, movie, cinema }) {
  const navigate = useNavigate();
  const { user, orders, refreshOrders } = usePublic();
  const [seatList, setSeatList] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(true);
  const [seatLoadError, setSeatLoadError] = useState('');
  const [selected, setSelected] = useState(() => {
    const saved = readStorage(`draft.${show.id}`, []);
    return Array.isArray(saved) ? saved.slice(0, 8) : [];
  });
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const paying = useRef(false);
  const panel = useRef(null);
  const previousStep = useRef(step);
  const bookingShow = useMemo(() => {
    const rowNames = [...new Set(seatList.map((seat) => seat.fila))];
    const columns = seatList.reduce((max, seat) => Math.max(max, seat.numeroAsiento), 0);
    return {
      ...show,
      rows: rowNames.length || 8,
      columns: columns || 10,
      occupied: seatList.filter((seat) => seat.ocupado).map((seat) => seat.name),
    };
  }, [seatList, show]);

  useEffect(() => {
    let active = true;
    getSeatsForShow(show.id)
      .then((seats) => {
        if (active) {
          setSeatList(seats);
          const occupied = new Set(seats.filter((seat) => seat.ocupado).map((seat) => seat.name));
          setSelected((current) => current.filter((seat) => !occupied.has(seat)));
        }
      })
      .catch((failure) => {
        if (active) {
          setSeatLoadError(failure.message || 'No se pudieron cargar las butacas.');
          setError(failure.message || 'No se pudieron cargar las butacas.');
        }
      })
      .finally(() => {
        if (active) setSeatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [show.id]);

  useEffect(() => {
    if (step !== previousStep.current) {
      panel.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: 'start' });
      previousStep.current = step;
    }
  }, [step]);
  const occupied = occupiedSeats(bookingShow, orders);
  function select(seat) {
    setError('');
    if (!selected.includes(seat) && selected.length >= 8) {
      setError('Puedes elegir un máximo de 8 butacas por compra.');
      return;
    }
    const next = selected.includes(seat)
      ? selected.filter((item) => item !== seat)
      : [...selected, seat].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    setSelected(next);
    try {
      writeStorage(`draft.${show.id}`, next);
    } catch {
      setError(
        'El navegador no permite guardar la selección. Se conservará mientras mantengas esta página abierta.',
      );
    }
  }
  function next() {
    try {
      validateSeats(bookingShow, selected, readStorage('orders', []));
      setError('');
      setStep(2);
    } catch (failure) {
      setError(failure.message);
      refreshOrders();
    }
  }
  async function pay(fields) {
    if (paying.current) return;
    paying.current = true;
    setBusy(true);
    setError('');
    try {
      const selectedSeatIds = selected.map(
        (name) => seatList.find((seat) => seat.name === name)?.id,
      );
      if (selectedSeatIds.some((id) => !id)) {
        throw new Error('Actualiza la selección: no se encontraron los IDs de las butacas.');
      }
      const result = await createReservation({
        show: bookingShow,
        seatIds: selectedSeatIds,
        customer: {
          name: fields.name.trim(),
          email: fields.email.trim().toLowerCase(),
          accountEmail: user?.email || null,
        },
        movie,
        cinema,
      });
      const storedOrders = readStorage('orders', []);
      try {
        writeStorage('orders', [result, ...storedOrders]);
        refreshOrders();
      } catch {
        // La reserva ya está confirmada en el backend; conservarla en el estado de navegación.
      }
      try {
        writeStorage(`draft.${show.id}`, []);
      } catch {
        // La reserva ya está confirmada en el backend.
      }
      navigate(`/web/comprobante/${result.id}`, { replace: true, state: { order: result } });
    } catch (failure) {
      setError(failure.message || 'No pudimos completar la reserva. Inténtalo de nuevo.');
      refreshOrders();
    } finally {
      setBusy(false);
      paying.current = false;
    }
  }
  return (
    <section className="pub-section pub-page">
      <Link
        className="pub-text-link pub-back"
        to={`/web/pelicula/${movie.id}?cinemaId=${cinema.id}&date=${show.date}#funciones`}
      >
        <ArrowLeft size={17} /> Cambiar función
      </Link>
      <div className="pub-section-heading">
        <div>
          <span className="pub-eyebrow">Ya casi estás en el cine</span>
          <h1>Haz tuyo este momento.</h1>
        </div>
      </div>
      <BookingProgress step={step} />
      <div className="pub-booking-grid">
        <div
          className="pub-booking-main"
          ref={panel}
          tabIndex={-1}
          role="group"
          aria-label={step === 1 ? 'Paso 1: selecciona tus butacas' : 'Paso 2: datos y pago'}
        >
          {error && (
            <p className="pub-error" role="alert">
              {error}
            </p>
          )}
          {step === 1 ? (
            <>
              <span className="pub-eyebrow">Paso 1 de 3</span>
              <h2>Elige tu lugar favorito.</h2>
              {seatsLoading ? (
                <p role="status">Cargando disponibilidad de butacas…</p>
              ) : seatLoadError ? (
                <p className="pub-error" role="alert">
                  {seatLoadError}
                </p>
              ) : (
                <SeatMap
                  show={bookingShow}
                  selected={selected}
                  occupied={occupied}
                  onSelect={select}
                />
              )}
              <div className="pub-section-heading pub-seat-bottom">
                <SeatSelectionSummary
                  selected={selected}
                  price={bookingShow.price}
                  onRemove={select}
                />
                <button
                  className="pub-button"
                  disabled={!selected.length || seatsLoading || Boolean(seatLoadError)}
                  onClick={next}
                >
                  Continuar <ArrowRight size={18} />
                </button>
              </div>
            </>
          ) : (
            <PaymentForm
              user={user}
              total={bookingTotal(bookingShow.price, selected)}
              onPay={pay}
              onBack={() => {
                setStep(1);
                setError('');
              }}
              busy={busy}
            />
          )}
        </div>
        <BookingSummary movie={movie} cinema={cinema} show={show} selected={selected} />
      </div>
    </section>
  );
}

export default function BookingPage() {
  const { user, movies, cinemas, shows } = usePublic();
  const location = useLocation();
  const [params] = useSearchParams();
  const show = shows.find((item) => String(item.id) === params.get('funcion'));
  if (!show || hasStarted(show))
    return (
      <EmptyState
        title="Elige una función disponible"
        action={
          <Link className="pub-button" to="/web/peliculas">
            Ver cartelera
          </Link>
        }
      >
        Este enlace no tiene una función válida o su horario ya pasó.
      </EmptyState>
    );
  const movie = movies.find((item) => item.id === show.movieId);
  const cinema = cinemas.find((item) => item.id === show.cinemaId);
  if (!movie || !cinema) {
    return <EmptyState title="No se pudo encontrar la película o la sede de esta función." />;
  }
  if (!user)
    return (
      <Navigate
        to={`/web/login?next=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  return <BookingFlow key={show.id} show={show} movie={movie} cinema={cinema} />;
}
