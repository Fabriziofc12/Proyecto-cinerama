package com.project.cinerama.service;

import com.project.cinerama.dto.response.AsientoResponse;
import com.project.cinerama.exception.ResourceNotFoundException;
import com.project.cinerama.persistence.repository.AsientoRepository;
import com.project.cinerama.persistence.repository.DetalleReservaRepository;
import com.project.cinerama.persistence.repository.FuncionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AsientoService {

    private final AsientoRepository asientoRepository;
    private final DetalleReservaRepository detalleReservaRepository;
    private final FuncionRepository funcionRepository;

    @Transactional(readOnly = true)
    public List<AsientoResponse> obtenerPorFuncion(Integer funcionId) {
        var funcion = funcionRepository.findByIdConRelaciones(funcionId)
                .orElseThrow(() -> new ResourceNotFoundException("Función no encontrada con ID: " + funcionId));
        var ocupados = detalleReservaRepository.findAsientoIdsOcupadosEnFuncion(funcionId);

        return asientoRepository.findBySalaId(funcion.getSala().getId()).stream()
                .map(asiento -> new AsientoResponse(
                        asiento.getId(),
                        asiento.getFila(),
                        asiento.getNumeroAsiento(),
                        asiento.getSala().getId(),
                        ocupados.contains(asiento.getId())
                ))
                .toList();
    }
}
