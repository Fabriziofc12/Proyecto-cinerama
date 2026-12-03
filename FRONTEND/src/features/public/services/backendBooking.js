import { getApi, postApi } from './api.js';

export async function getSeatsForShow(showId) {
  const seats = await getApi(`/asientos/funcion/${showId}`);
  if (!seats.length) throw new Error('Esta función todavía no tiene butacas configuradas.');
  return seats.map((seat) => ({
    ...seat,
    name: `${seat.fila}${seat.numeroAsiento}`,
  }));
}

export async function getMyReservations() {
  return getApi('/reservas/mis');
}

export function reservationToOrder(reservation, { movies, shows, user }) {
  const startsAt = reservation.fechaHoraFuncion;
  if (
    typeof startsAt !== 'string' ||
    startsAt.length < 16 ||
    !Array.isArray(reservation.detalles)
  ) {
    throw new Error('El servidor devolvió datos incompletos para una reserva.');
  }
  const language = typeof reservation.idioma === 'string' ? reservation.idioma.toLowerCase() : '';
  const show = shows.find((item) => item.id === reservation.funcionId) || {
    id: reservation.funcionId,
    date: startsAt.slice(0, 10),
    time: startsAt.slice(11, 16),
    hall: reservation.salaNombre,
    format: reservation.formato,
    language: language.startsWith('es') ? 'ES' : 'EN',
  };
  const movie = movies.find((item) => item.title === reservation.peliculaTitulo);

  return {
    id: String(reservation.id),
    receiptSeries: 'B001',
    receiptNumber: reservation.id,
    show,
    seats: reservation.detalles.map((detail) => `${detail.fila}${detail.numeroAsiento}`),
    customer: { name: user.name, email: user.email, accountEmail: user.email },
    movieTitle: reservation.peliculaTitulo,
    poster: movie?.poster || '',
    cinemaName: reservation.cineNombre,
    total: Number(reservation.montoTotal),
    createdAt: reservation.fechaCreacion,
  };
}

export async function createReservation({ show, seatIds, customer, movie }) {
  const reservation = await postApi('/reservas', {
    funcionId: show.id,
    nombreInvitado: customer.name,
    correoInvitado: customer.email,
    asientoIds: seatIds,
  });

  const seats = reservation.detalles.map((detail) => `${detail.fila}${detail.numeroAsiento}`);
  return {
    id: String(reservation.id),
    receiptSeries: 'B001',
    receiptNumber: reservation.id,
    show,
    seats,
    customer,
    movieTitle: reservation.peliculaTitulo,
    poster: movie.poster,
    cinemaName: reservation.cineNombre,
    total: Number(reservation.montoTotal),
    createdAt: reservation.fechaCreacion,
  };
}
