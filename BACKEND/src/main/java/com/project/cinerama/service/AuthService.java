package com.project.cinerama.service;

import com.project.cinerama.dto.request.LoginRequest;
import com.project.cinerama.dto.request.UsuarioRequest;
import com.project.cinerama.dto.response.AuthResponse;
import com.project.cinerama.dto.response.UsuarioResponse;
import com.project.cinerama.exception.ResourceNotFoundException;
import com.project.cinerama.mapper.UsuarioMapper;
import com.project.cinerama.persistence.entity.UsuarioEntity;
import com.project.cinerama.persistence.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioService usuarioService;
    private final UsuarioMapper usuarioMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;

    @Value("${app.jwt.access-token-seconds}")
    private long accessTokenSeconds;

    @Transactional(readOnly = true)
    public AuthResponse iniciarSesion(LoginRequest request) {
        String correo = request.correoElectronico().trim().toLowerCase(Locale.ROOT);
        UsuarioEntity usuario = usuarioRepository.findByCorreoElectronico(correo)
                .orElseThrow(() -> new BadCredentialsException("Correo o contraseña incorrectos."));
        if (!passwordEncoder.matches(request.contrasena(), usuario.getContrasenaHash())) {
            throw new BadCredentialsException("Correo o contraseña incorrectos.");
        }
        return crearRespuesta(usuarioMapper.toResponse(usuario));
    }

    @Transactional
    public AuthResponse registrar(UsuarioRequest request) {
        UsuarioResponse registrado = usuarioService.registrar(request);
        return crearRespuesta(registrado);
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtenerUsuarioActual(Integer userId) {
        UsuarioEntity usuario = usuarioRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario autenticado no encontrado."));
        return usuarioMapper.toResponse(usuario);
    }

    private AuthResponse crearRespuesta(UsuarioResponse usuario) {
        String token = jwtTokenService.createToken(usuario.id(), usuario.correoElectronico(), usuario.rol());
        return new AuthResponse(token, "Bearer", accessTokenSeconds, usuario);
    }
}
