INSERT INTO usuarios (
    id, nombre_completo, correo_electronico, contrasena_hash, rol
) VALUES
    (1, 'Admin Central', 'admin@cinerama.com',
     '$2a$10$VlUsMlY5IcDM1HWQBo122u/mPfjw0.YEE01cDZqNHm7bDNtNkesfG', 'ADMIN'),
    (2, 'Anna Martinez', 'anna.martinez@cinerama.com',
     '$2a$10$K3trM.7MqW/IMhbYLUs6NuaH3wDJ/ZKhs9x6cTucGdGEDQxm/7zHG', 'OPERARIO'),
    (3, 'Cliente Demo', 'cliente.demo@example.test',
     '$2a$10$hh.ddUi1JS6kRdumls2Fw.VD3S2rZfFVlzG1TYF4aaXTzA.wY/hxa', 'CLIENTE');

SELECT setval(pg_get_serial_sequence('usuarios', 'id'), (SELECT MAX(id) FROM usuarios), TRUE);
