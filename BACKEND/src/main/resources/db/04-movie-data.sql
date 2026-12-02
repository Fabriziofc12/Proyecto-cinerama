INSERT INTO peliculas (
    id, titulo, sinopsis, duracion_minutos, clasificacion,
    url_poster, url_banner, url_trailer, es_estreno
) VALUES
    (1, 'El Mago del Kremlin', 'Un asesor político descubre el precio de moldear la opinión pública.', 152, 'PG',
     'https://www.cinerama.com.pe/_admin/assets/images/peliculas/PosterMain4.jpg', NULL, 'https://www.youtube-nocookie.com/embed/zLp5wtOwhpE', FALSE),
    (2, 'Exit 8', 'Un viajero debe encontrar las anomalías de un pasillo para escapar.', 95, 'PG',
     'https://www.cinerama.com.pe/_admin/assets/images/peliculas/8_ban_deguchi-289035682-large.jpg', NULL, 'https://www.youtube-nocookie.com/embed/DlRQ1oatOt8', FALSE),
    (3, 'El Diablo Viste a la Moda 2', 'Una nueva etapa en el mundo de la moda pone a prueba viejas ambiciones.', 120, 'PG',
     'https://www.cinerama.com.pe/_admin/assets/images/peliculas/diablos.jpg', NULL, 'https://www.youtube-nocookie.com/embed/LJrcTJqVtf4', FALSE),
    (4, 'Mortal Kombat II', 'Los campeones se enfrentan en una batalla decisiva por el destino de sus mundos.', 116, 'PG',
     'https://www.cinerama.com.pe/_admin/assets/images/peliculas/mortale.jpg', NULL, 'https://www.youtube-nocookie.com/embed/yKyEf67u6nI', FALSE),
    (5, 'Michael', 'Un recorrido musical por la vida de un artista que marcó generaciones.', 127, 'PG-14',
     'https://www.cinerama.com.pe/_admin/assets/images/peliculas/michael-335783380-large.jpg', NULL, 'https://www.youtube-nocookie.com/embed/o1HQSh6zZ8s', FALSE),
    (6, 'La Posesion de la Momia', 'El regreso de una niña desaparecida transforma la esperanza de su familia.', 135, 'PG-14',
     'https://www.cinerama.com.pe/_admin/assets/images/peliculas/Sin%20t%C3%ADtulo1.jpg', NULL, 'https://www.youtube-nocookie.com/embed/az6bdokjRk8', FALSE),
    (7, 'Boulevard', 'Dos jóvenes encuentran una conexión inesperada mientras imaginan un futuro distinto.', 115, 'PG-14',
     'https://www.cinerama.com.pe/_admin/assets/images/peliculas/boule.jpg', NULL, 'https://www.youtube-nocookie.com/embed/rZ6xn57p4J0', FALSE),
    (8, 'Super Mario Galaxy La Pelicula', 'Una aventura animada que lleva a Mario y sus amigos a la galaxia.', 103, 'PG',
     'https://www.cinerama.com.pe/_admin/assets/images/peliculas/unnamed.jpg', NULL, 'https://www.youtube-nocookie.com/embed/iTzCWDQSwvk', FALSE);

INSERT INTO pelicula_generos (pelicula_id, genero_id) VALUES
    (1, 5),
    (2, 6),
    (3, 5),
    (4, 1),
    (5, 11),
    (6, 6),
    (7, 7),
    (8, 9);

INSERT INTO pelicula_idiomas (pelicula_id, idioma_id) VALUES
    (1, 1),
    (2, 1),
    (3, 2),
    (4, 1),
    (5, 2),
    (6, 1),
    (7, 1),
    (8, 1);

INSERT INTO pelicula_formatos (pelicula_id, formato_id) VALUES
    (1, 1),
    (2, 1),
    (3, 1),
    (4, 1),
    (5, 1),
    (6, 1),
    (7, 1),
    (8, 1),
    (8, 2);

SELECT setval(pg_get_serial_sequence('peliculas', 'id'), (SELECT MAX(id) FROM peliculas), TRUE);
