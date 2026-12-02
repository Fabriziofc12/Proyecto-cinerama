package com.project.cinerama.controller;

import com.project.cinerama.dto.response.AsientoResponse;
import com.project.cinerama.service.AsientoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/asientos")
@RequiredArgsConstructor
public class AsientoController {

    private final AsientoService asientoService;

    @GetMapping("/funcion/{funcionId}")
    public ResponseEntity<List<AsientoResponse>> listarPorFuncion(@PathVariable Integer funcionId) {
        return ResponseEntity.ok(asientoService.obtenerPorFuncion(funcionId));
    }
}
