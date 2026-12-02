import { getApi } from './api.js';
import { movieDetails } from '../data/movieDetails.js';

const languageCode = (name = '') => (/^(es|español|spanish)/i.test(name.trim()) ? 'ES' : 'EN');

export async function loadPublicCatalog() {
  const [movieRows, cinemaRows, functionRows] = await Promise.all([
    getApi('/peliculas'),
    getApi('/cines'),
    getApi('/funciones'),
  ]);

  const shows = functionRows.map((row) => {
    const startsAt = row.fechaHoraInicio;
    return {
      id: row.id,
      movieId: row.peliculaId,
      cinemaId: row.cineId,
      date: startsAt.slice(0, 10),
      time: startsAt.slice(11, 16),
      hall: row.salaNombre,
      format: row.formato,
      language: languageCode(row.idioma),
      price: Number(row.precioEntrada),
      rows: 8,
      columns: 10,
      occupied: [],
      salaId: row.salaId,
    };
  });

  const movies = movieRows.map((row) => {
    const details = movieDetails[row.id] || {};
    const genres = [...(row.generos || [])];
    const formats = [...(row.formatos || [])];
    const languages = [...(row.idiomas || [])];
    return {
      ...details,
      id: row.id,
      title: row.titulo,
      synopsis: row.sinopsis || details.synopsis || '',
      duration: row.duracionMinutos,
      rating: row.clasificacion,
      poster: row.urlPoster || '',
      backdrop: row.urlBanner || details.backdrop || '',
      trailerUrl:
        row.urlTrailer ||
        (details.trailerId ? `https://www.youtube-nocookie.com/embed/${details.trailerId}` : ''),
      genre: genres.join(', ') || 'Cine',
      genres,
      format: formats,
      language: languages.length ? languageCode(languages[0]) : 'ES',
      languages,
      status: row.esEstreno ? 'presale' : 'active',
    };
  });

  for (const movie of movies) {
    if (movie.status !== 'presale' && !shows.some((show) => show.movieId === movie.id)) {
      movie.status = 'upcoming';
    }
  }

  const cinemas = cinemaRows.map((row) => {
    const cinemaShows = shows.filter((show) => show.cinemaId === row.id);
    return {
      id: row.id,
      name: row.nombre,
      city: row.ciudadNombre,
      address: row.direccion,
      img: row.urlImagen || '',
      halls: new Set(cinemaShows.map((show) => show.salaId)).size,
      formats: [...new Set(cinemaShows.map((show) => show.format))].join(', '),
    };
  });

  return { movies, cinemas, shows };
}
