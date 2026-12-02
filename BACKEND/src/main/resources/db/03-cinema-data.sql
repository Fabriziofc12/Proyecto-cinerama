INSERT INTO cines (id, ciudad_id, nombre, direccion, url_imagen) VALUES
    (1, 1, 'Cinerama Pacífico', 'Av. José Pardo 121, Miraflores - Lima - Lima',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/pacifico.jpg'),
    (2, 2, 'Cinerama Minka', 'Av. Argentina 3093 CC Minka 2do Nivel Callao',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/minka.jpg'),
    (3, 4, 'Cinerama Chimbote', 'Av. V. Raúl H. de la Torre Mega Plaza Chimbote',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/WhatsApp%20Image%202022-10-13%20at%2022.48.12.jpeg'),
    (4, 5, 'Cinerama Ica Megaplaza', 'Av. Los Maestros S/N CC Mega Plaza Ica',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/ICAQUINDE.jpeg'),
    (5, 6, 'Cinerama Piura', 'Av. Grau 1460 CC. Plaza del Sol',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/IMG-20240510-WA0017.jpg'),
    (6, 7, 'Cinerama Tarapoto', 'Av. Alfonso Ugarte 1360 Tarapoto',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/WhatsApp%20Image%202022-10-13%20at%2014.38.54.jpeg'),
    (7, 8, 'Cinerama Cajamarca', 'Jr. Sor Manuela Gil 151 CC Megaplaza Cajamarca',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/WhatsApp%20Image%202022-10-13%20at%2022.48.43.jpeg'),
    (8, 5, 'Cinerama Sol', 'Av. San Martín 727 CC Plaza del Sol, Ica',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/WhatsApp%20Image%202022-10-13%20at%2022.06.44.jpeg'),
    (9, 9, 'Cinerama Huacho', 'Colón 601 CC Plaza del Sol 2do Nivel',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/IMG-20231027-WA0026.jpg'),
    (10, 10, 'Cinerama Moyobamba', 'Jr. Manuel del Águila 542 Moyobamba',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/WhatsApp%20Image%202022-10-12%20at%2019.36.43.jpeg'),
    (11, 3, 'Cinerama Cusco', 'Calle Cruz Verde 347 CC Imperial Plaza Cusco',
     'https://www.cinerama.com.pe/_admin/assets/images/cines/WhatsApp%20Image%202022-10-13%20at%2022.50.32.jpeg');

INSERT INTO salas (id, cine_id, nombre, total_asientos)
SELECT
    ROW_NUMBER() OVER (ORDER BY distribucion.cine_id, sala.numero)::INTEGER,
    distribucion.cine_id,
    'Sala ' || sala.numero,
    COALESCE(detalle.total_asientos, 80)
FROM (VALUES
    (1, 5),
    (2, 2),
    (3, 1),
    (4, 1),
    (5, 4),
    (6, 4),
    (7, 4),
    (8, 3),
    (9, 3),
    (10, 3),
    (11, 4)
) AS distribucion(cine_id, cantidad_salas)
CROSS JOIN LATERAL generate_series(1, distribucion.cantidad_salas) AS sala(numero)
LEFT JOIN (VALUES
    (1, 1, 280),
    (1, 2, 180),
    (1, 3, 150),
    (1, 4, 80),
    (1, 5, 120),
    (2, 1, 200),
    (2, 2, 160),
    (3, 1, 130),
    (4, 1, 310)
) AS detalle(cine_id, sala_numero, total_asientos)
    ON detalle.cine_id = distribucion.cine_id
    AND detalle.sala_numero = sala.numero;

SELECT setval(pg_get_serial_sequence('cines', 'id'), (SELECT MAX(id) FROM cines), TRUE);
SELECT setval(pg_get_serial_sequence('salas', 'id'), (SELECT MAX(id) FROM salas), TRUE);
