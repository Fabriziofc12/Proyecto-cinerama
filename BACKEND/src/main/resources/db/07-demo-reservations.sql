WITH funcion_demo AS (
    SELECT f.id, f.sala_id, f.precio_entrada
    FROM funciones f
    WHERE f.fecha_hora_inicio > CURRENT_TIMESTAMP
    ORDER BY f.fecha_hora_inicio, f.id
    LIMIT 1
),
reserva_invitado AS (
    INSERT INTO reservas (
        funcion_id, nombre_invitado, correo_invitado, monto_total, estado
    )
    SELECT
        id, 'Cliente Invitado', 'cliente.invitado@example.test',
        precio_entrada * 2, 'CONFIRMADA'
    FROM funcion_demo
    RETURNING id
),
reserva_cliente AS (
    INSERT INTO reservas (
        usuario_id, funcion_id, monto_total, estado
    )
    SELECT
        usuario.id, funcion_demo.id, funcion_demo.precio_entrada * 2, 'CONFIRMADA'
    FROM funcion_demo
    CROSS JOIN usuarios usuario
    WHERE usuario.correo_electronico = 'cliente.demo@example.test'
    RETURNING id, funcion_id
)
INSERT INTO detalle_reservas (reserva_id, asiento_id, precio_unitario)
SELECT
    reserva_invitado.id,
    asiento.id,
    funcion_demo.precio_entrada
FROM reserva_invitado
CROSS JOIN funcion_demo
JOIN asientos asiento ON asiento.sala_id = funcion_demo.sala_id
WHERE asiento.fila = 'A' AND asiento.numero_asiento IN (1, 2)
UNION ALL
SELECT
    reserva_cliente.id,
    asiento.id,
    funcion_demo.precio_entrada
FROM reserva_cliente
JOIN funcion_demo ON funcion_demo.id = reserva_cliente.funcion_id
JOIN asientos asiento ON asiento.sala_id = funcion_demo.sala_id
WHERE asiento.fila = 'B' AND asiento.numero_asiento IN (1, 2);
