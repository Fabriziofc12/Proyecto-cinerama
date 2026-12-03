package com.project.cinerama.controller;

import com.project.cinerama.dto.request.LoginRequest;
import com.project.cinerama.dto.request.UsuarioRequest;
import com.project.cinerama.dto.response.AuthResponse;
import com.project.cinerama.dto.response.UsuarioResponse;
import com.project.cinerama.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> registrar(@Valid @RequestBody UsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registrar(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> iniciarSesion(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.iniciarSesion(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponse> usuarioActual(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(authService.obtenerUsuarioActual(Integer.valueOf(jwt.getSubject())));
    }
}
