package com.project.cinerama.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

import java.util.Set;

/**
 * DTO de entrada para crear una Reserva.
 *
 * RNF-02: El Service envuelve toda la lógica de este request en @Transactional.
 * RN-02: El Service verifica disponibilidad con PESSIMISTIC_WRITE lock.
 * RN-03: El Service calcula montoTotal = asientoIds.size() × funcion.precioEntrada.
 *
 * La identidad del usuario se obtiene del JWT, nunca de este request.
 * La ausencia de autenticación representa una compra como invitado (RF-10).
 */
public record ReservaRequest(

    @NotNull(message = "Debe indicar la función")
    Integer funcionId,

    @Size(max = 150, message = "El nombre no puede superar los 150 caracteres")
    String nombreInvitado,

    @Email(message = "El correo del invitado no es válido")
    @Size(max = 150, message = "El correo no puede superar los 150 caracteres")
    String correoInvitado,

    @NotEmpty(message = "Debe seleccionar al menos un asiento")
    Set<Integer> asientoIds

) {}
