import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import {
  createReservation,
  getMyReservations,
  reservationToOrder,
} from '../src/features/public/services/backendBooking.js';
import { loadPublicCatalog } from '../src/features/public/services/catalogApi.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('el catálogo del backend se transforma al modelo que consume el sitio público', async () => {
  const responses = {
    '/api/peliculas': [
      {
        id: 1,
        titulo: 'Película de prueba',
        sinopsis: 'Historia de prueba',
        duracionMinutos: 100,
        clasificacion: 'PG',
        urlPoster: '/poster.jpg',
        urlBanner: null,
        urlTrailer: null,
        esEstreno: false,
        generos: ['Drama'],
        idiomas: ['Español'],
        formatos: ['2D'],
      },
      {
        id: 2,
        titulo: 'Estreno futuro',
        duracionMinutos: 90,
        clasificacion: 'PG',
        esEstreno: false,
        generos: ['Drama'],
        idiomas: ['Español'],
        formatos: ['2D'],
      },
    ],
    '/api/cines': [
      {
        id: 4,
        nombre: 'Cine de prueba',
        ciudadNombre: 'Lima',
        direccion: 'Dirección',
        urlImagen: '',
      },
    ],
    '/api/funciones': [
      {
        id: 9,
        peliculaId: 1,
        salaId: 5,
        salaNombre: 'Sala 1',
        cineId: 4,
        formato: '2D',
        idioma: 'Español',
        fechaHoraInicio: '2030-01-02T18:30:00',
        precioEntrada: 18,
      },
    ],
  };
  globalThis.fetch = async (url) =>
    new Response(JSON.stringify(responses[url]), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });

  const catalog = await loadPublicCatalog();

  assert.equal(catalog.movies[0].title, 'Película de prueba');
  assert.equal(catalog.movies[1].status, 'upcoming');
  assert.equal(catalog.cinemas[0].halls, 1);
  assert.deepEqual(catalog.shows[0], {
    id: 9,
    movieId: 1,
    cinemaId: 4,
    date: '2030-01-02',
    time: '18:30',
    hall: 'Sala 1',
    format: '2D',
    language: 'ES',
    price: 18,
    rows: 8,
    columns: 10,
    occupied: [],
    salaId: 5,
  });
});

test('la reserva envía los IDs al backend y nunca envía datos de tarjeta', async () => {
  let submitted;
  globalThis.fetch = async (_url, options) => {
    submitted = JSON.parse(options.body);
    return new Response(
      JSON.stringify({
        id: 51,
        peliculaTitulo: 'Película de prueba',
        cineNombre: 'Cine de prueba',
        montoTotal: 36,
        fechaCreacion: '2030-01-01T10:00:00',
        detalles: [
          { fila: 'A', numeroAsiento: 1 },
          { fila: 'A', numeroAsiento: 2 },
        ],
      }),
      { status: 201, headers: { 'content-type': 'application/json' } },
    );
  };

  const order = await createReservation({
    show: { id: 8 },
    seatIds: [101, 102],
    customer: { name: 'Cliente de prueba', email: 'cliente@example.test' },
    movie: { poster: '/poster.jpg' },
    card: '4111111111111111',
  });

  assert.deepEqual(submitted, {
    funcionId: 8,
    nombreInvitado: 'Cliente de prueba',
    correoInvitado: 'cliente@example.test',
    asientoIds: [101, 102],
  });
  assert.equal(order.id, '51');
  assert.deepEqual(order.seats, ['A1', 'A2']);
  assert.equal(order.total, 36);
});

test('createReservation lanza un error cuando el servidor devuelve 401', async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ message: 'No autenticado' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    });

  await assert.rejects(
    () =>
      createReservation({
        show: { id: 8 },
        seatIds: [101],
        customer: { name: 'Anon', email: 'anon@example.test' },
        movie: { poster: '/poster.jpg' },
      }),
    /No autenticado/,
  );
});

test('el historial de cuenta carga las reservas del usuario y las adapta al formato del comprobante', async () => {
  globalThis.fetch = async (url) => {
    assert.equal(url, '/api/reservas/mis');
    return new Response(
      JSON.stringify([
        {
          id: 51,
          montoTotal: 36,
          fechaCreacion: '2030-01-01T10:00:00',
          funcionId: 8,
          peliculaTitulo: 'Película de prueba',
          fechaHoraFuncion: '2030-01-02T18:30:00',
          salaNombre: 'Sala 1',
          cineNombre: 'Cine de prueba',
          formato: '2D',
          idioma: 'Español',
          detalles: [
            { fila: 'A', numeroAsiento: 1 },
            { fila: 'A', numeroAsiento: 2 },
          ],
        },
      ]),
      { status: 200, headers: { 'content-type': 'application/json' } },
    );
  };
  const [reservation] = await getMyReservations();
  const order = reservationToOrder(reservation, {
    movies: [{ title: 'Película de prueba', poster: '/poster.jpg' }],
    shows: [],
    user: { name: 'Cliente de prueba', email: 'cliente@example.test' },
  });

  assert.equal(order.id, '51');
  assert.deepEqual(order.show, {
    id: 8,
    date: '2030-01-02',
    time: '18:30',
    hall: 'Sala 1',
    format: '2D',
    language: 'ES',
  });
  assert.deepEqual(order.seats, ['A1', 'A2']);
  assert.equal(order.poster, '/poster.jpg');
  assert.equal(order.customer.accountEmail, 'cliente@example.test');
});
