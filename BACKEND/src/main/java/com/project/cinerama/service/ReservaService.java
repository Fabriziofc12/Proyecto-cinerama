package com.project.cinerama.service;

import com.project.cinerama.dto.request.ReservaRequest;
import com.project.cinerama.dto.response.ReservaResponse;
import com.project.cinerama.exception.BusinessRuleException;
import com.project.cinerama.exception.ResourceNotFoundException;
import com.project.cinerama.mapper.ReservaMapper;
import com.project.cinerama.persistence.entity.*;
import com.project.cinerama.persistence.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReservaService {

    private final ReservaRepository reservaRepository;
    private final DetalleReservaRepository detalleReservaRepository;
    private final FuncionRepository funcionRepository;
    private final AsientoRepository asientoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ReservaMapper reservaMapper;

    @Transactional(readOnly = true)
    public List<ReservaResponse> obtenerPorUsuario(Integer usuarioId) {
        return reservaRepository.findByUsuarioId(usuarioId).stream()
                .map(reservaMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ReservaResponse obtenerPorId(Integer id) {
        ReservaEntity reserva = reservaRepository.findByIdConDetalles(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reserva no encontrada con ID: " + id));
        return reservaMapper.toResponse(reserva);
    }

    /**
     * Creación Transaccional de Reservas con Bloqueo Pesimista (PESSIMISTIC_WRITE).
     */
    @Transactional
    public ReservaResponse crearReserva(ReservaRequest request, Integer usuarioAutenticadoId) {
        FuncionEntity funcion = funcionRepository.findById(request.funcionId())
                .orElseThrow(() -> new ResourceNotFoundException("Función no encontrada con ID: " + request.funcionId()));

        if (funcion.getFechaHoraInicio().isBefore(LocalDateTime.now())) {
            throw new BusinessRuleException("No se pueden reservar asientos para una función que ya comenzó.");
        }
        if (request.asientoIds().size() > 8) {
            throw new BusinessRuleException("No se pueden reservar más de 8 asientos por operación.");
        }

        List<AsientoEntity> asientosSolicitados = asientoRepository.findAllByIdsForUpdate(
                request.asientoIds().stream().sorted().toList()
        );
        if (asientosSolicitados.size() != request.asientoIds().size()) {
            throw new ResourceNotFoundException("Uno o más asientos seleccionados no existen.");
        }

        List<DetalleReservaEntity> asientosOcupados = detalleReservaRepository.findAsientosOcupadosEnFuncionConLock(
                request.funcionId(),
                request.asientoIds()
        );

        if (!asientosOcupados.isEmpty()) {
            throw new BusinessRuleException("Uno o más de los asientos seleccionados ya no se encuentran disponibles para esta función.");
        }

        UsuarioEntity usuario = null;
        if (usuarioAutenticadoId != null) {
            usuario = usuarioRepository.findById(usuarioAutenticadoId)
                    .orElseThrow(() -> new ResourceNotFoundException("Usuario autenticado no encontrado."));
        } else if (request.nombreInvitado() == null || request.nombreInvitado().isBlank()
                || request.correoInvitado() == null || request.correoInvitado().isBlank()) {
            throw new BusinessRuleException("El nombre y correo son obligatorios para una reserva como invitado.");
        }

        Map<Integer, AsientoEntity> asientosPorId = asientosSolicitados.stream()
                .collect(Collectors.toMap(AsientoEntity::getId, Function.identity()));
        for (Integer asientoId : request.asientoIds()) {
            AsientoEntity asiento = asientosPorId.get(asientoId);
            if (!asiento.getSala().getId().equals(funcion.getSala().getId())) {
                throw new BusinessRuleException("El asiento ID " + asientoId + " no pertenece a la sala de esta función.");
            }
        }

        BigDecimal precioEntrada = funcion.getPrecioEntrada();
        BigDecimal montoTotal = precioEntrada.multiply(BigDecimal.valueOf(request.asientoIds().size()));

        ReservaEntity reserva = ReservaEntity.builder()
                .funcion(funcion)
                .usuario(usuario)
                .nombreInvitado(usuario == null ? request.nombreInvitado().trim() : null)
                .correoInvitado(usuario == null ? request.correoInvitado().trim().toLowerCase() : null)
                .montoTotal(montoTotal)
                .estado(ReservaEstado.CONFIRMADA)
                .build();

        for (Integer asientoId : request.asientoIds()) {
            DetalleReservaEntity detalle = DetalleReservaEntity.builder()
                    .reserva(reserva)
                    .asiento(asientosPorId.get(asientoId))
                    .precioUnitario(precioEntrada)
                    .build();

            reserva.getDetalles().add(detalle);
        }

        ReservaEntity guardada = reservaRepository.save(reserva);

        return reservaRepository.findByIdConDetalles(guardada.getId())
                .map(reservaMapper::toResponse)
                .orElseThrow(() -> new IllegalStateException("No se pudo recuperar la reserva recién creada."));
    }
}
