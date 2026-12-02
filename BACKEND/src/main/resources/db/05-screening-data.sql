INSERT INTO asientos (sala_id, fila, numero_asiento)
SELECT
    sala.id,
    CASE
        WHEN fila.numero <= 26 THEN CHR(64 + fila.numero)
        ELSE CHR(64 + ((fila.numero - 1) / 26)) || CHR(65 + ((fila.numero - 1) % 26))
    END,
    ((asiento.numero - 1) % 10) + 1
FROM salas sala
CROSS JOIN LATERAL generate_series(1, sala.total_asientos) AS asiento(numero)
CROSS JOIN LATERAL (
    SELECT ((asiento.numero - 1) / 10) + 1 AS numero
) AS fila;

INSERT INTO funciones (
    pelicula_id, sala_id, formato_id, idioma_id, fecha_hora_inicio, precio_entrada
)
SELECT
    programa.pelicula_id,
    sala.id,
    CASE WHEN programa.pelicula_id = 8 AND sala.id % 2 = 0 THEN 2 ELSE 1 END,
    CASE WHEN programa.pelicula_id IN (3, 5) THEN 2 ELSE 1 END,
    CURRENT_DATE + dia.numero + TIME '12:00' + (horario.numero - 1) * INTERVAL '3 hours',
    CASE sala.id
        WHEN 1 THEN 35.00
        WHEN 2 THEN 25.00
        WHEN 3 THEN 18.00
        WHEN 5 THEN 45.00
        WHEN 6 THEN 18.00
        WHEN 7 THEN 25.00
        WHEN 8 THEN 16.00
        ELSE 18.00
    END
FROM salas sala
CROSS JOIN generate_series(1, 7) AS dia(numero)
CROSS JOIN generate_series(1, 4) AS horario(numero)
CROSS JOIN LATERAL (
    SELECT ((dia.numero + horario.numero + sala.id - 3) % 8) + 1 AS pelicula_id
) AS programa
WHERE sala.id NOT IN (4, 9);

SELECT setval(pg_get_serial_sequence('asientos', 'id'), (SELECT MAX(id) FROM asientos), TRUE);
SELECT setval(pg_get_serial_sequence('funciones', 'id'), (SELECT MAX(id) FROM funciones), TRUE);
