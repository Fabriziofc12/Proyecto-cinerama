INSERT INTO ciudades (id, nombre) VALUES
    (1, 'Lima'),
    (2, 'Callao'),
    (3, 'Cusco'),
    (4, 'Chimbote'),
    (5, 'Ica'),
    (6, 'Piura'),
    (7, 'Tarapoto'),
    (8, 'Cajamarca'),
    (9, 'Huacho'),
    (10, 'Moyobamba');

INSERT INTO generos (id, nombre) VALUES
    (1, 'Acción'),
    (2, 'Aventura'),
    (3, 'Comedia'),
    (4, 'Sci-Fi'),
    (5, 'Drama'),
    (6, 'Terror'),
    (7, 'Romance'),
    (8, 'Thriller'),
    (9, 'Animación'),
    (10, 'Documental'),
    (11, 'Musical');

INSERT INTO idiomas (id, nombre) VALUES
    (1, 'Español'),
    (2, 'Inglés');

INSERT INTO formatos (id, nombre) VALUES
    (1, '2D'),
    (2, '3D');

SELECT setval(pg_get_serial_sequence('ciudades', 'id'), (SELECT MAX(id) FROM ciudades), TRUE);
SELECT setval(pg_get_serial_sequence('generos', 'id'), (SELECT MAX(id) FROM generos), TRUE);
SELECT setval(pg_get_serial_sequence('idiomas', 'id'), (SELECT MAX(id) FROM idiomas), TRUE);
SELECT setval(pg_get_serial_sequence('formatos', 'id'), (SELECT MAX(id) FROM formatos), TRUE);
