package com.project.cinerama;

import com.project.cinerama.dto.request.LoginRequest;
import com.project.cinerama.dto.request.UsuarioRequest;
import com.project.cinerama.dto.response.AuthResponse;
import com.project.cinerama.persistence.entity.UsuarioEntity;
import com.project.cinerama.persistence.entity.UsuarioRol;
import com.project.cinerama.persistence.repository.UsuarioRepository;
import com.project.cinerama.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtValidationException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CineramaApplicationTests {

	@Autowired
	private AuthService authService;

	@Autowired
	private UsuarioRepository usuarioRepository;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private JwtDecoder jwtDecoder;

	@Autowired
	private JwtEncoder jwtEncoder;

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ObjectMapper objectMapper;

	@Test
	void contextLoads() {
	}

	@Test
	void registrationHashesPasswordAndIssuesClientToken() {
		String correo = "cliente-" + UUID.randomUUID() + "@example.test";
		String contrasena = "Password123";

		AuthResponse registrado = authService.registrar(
				new UsuarioRequest("Cliente de prueba", correo, contrasena));
		UsuarioEntity persistido = usuarioRepository.findById(registrado.usuario().id()).orElseThrow();

		assertEquals(UsuarioRol.CLIENTE, registrado.usuario().rol());
		assertNotEquals(contrasena, persistido.getContrasenaHash());
		assertTrue(passwordEncoder.matches(contrasena, persistido.getContrasenaHash()));

		var jwt = jwtDecoder.decode(registrado.accessToken());
		assertEquals(registrado.usuario().id().toString(), jwt.getSubject());
		assertEquals(List.of("CLIENTE"), jwt.getClaimAsStringList("roles"));
		assertEquals("https://cinerama.test", jwt.getIssuer().toString());
		assertEquals(300, registrado.expiresIn());
		assertEquals(300, jwt.getExpiresAt().getEpochSecond() - jwt.getIssuedAt().getEpochSecond());
	}

	@Test
	void jwtDecoderRejectsTokensFromAnotherIssuer() {
		Instant issuedAt = Instant.now();
		String token = jwtEncoder.encode(
				JwtEncoderParameters.from(
						JwsHeader.with(MacAlgorithm.HS256).build(),
						JwtClaimsSet.builder()
								.issuer("another-service")
								.issuedAt(issuedAt)
								.expiresAt(issuedAt.plusSeconds(60))
								.subject("1")
								.build()))
				.getTokenValue();

		assertThrows(
				JwtValidationException.class,
				() -> jwtDecoder.decode(token));
	}

	@Test
	void loginAcceptsCorrectPasswordAndRejectsIncorrectPassword() {
		String correo = "login-" + UUID.randomUUID() + "@example.test";
		authService.registrar(new UsuarioRequest("Cliente de prueba", correo, "Password123"));

		assertEquals(
				UsuarioRol.CLIENTE,
				authService.iniciarSesion(new LoginRequest(correo.toUpperCase(), "Password123"))
						.usuario().rol());
		assertThrows(
				BadCredentialsException.class,
				() -> authService.iniciarSesion(new LoginRequest(correo, "incorrecta")));
	}

	@Test
	void publicRegistrationIssuesBearerTokenAndProtectsPrivateEndpoints() throws Exception {
		String correo = "http-" + UUID.randomUUID() + "@example.test";
		String body = """
				{"nombreCompleto":"Cliente HTTP","correoElectronico":"%s","contrasena":"Password123"}
				""".formatted(correo);

		mockMvc.perform(get("/api/auth/me"))
				.andExpect(status().isUnauthorized());

		var response = mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(body))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.usuario.rol").value("CLIENTE"))
				.andReturn();
		AuthResponse registered = objectMapper.readValue(
				response.getResponse().getContentAsString(), AuthResponse.class);

		mockMvc.perform(get("/api/auth/me")
						.header("Authorization", "Bearer " + registered.accessToken()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.correoElectronico").value(correo));
		mockMvc.perform(get("/api/reservas/mis")
						.header("Authorization", "Bearer " + registered.accessToken()))
				.andExpect(status().isOk())
				.andExpect(content().json("[]"));
		mockMvc.perform(get("/api/usuarios")
						.header("Authorization", "Bearer " + registered.accessToken()))
				.andExpect(status().isForbidden());
	}

	@Test
	void operatorCanReadReservationsButCannotManageUsersOrCatalog() throws Exception {
		String correo = "operario-" + UUID.randomUUID() + "@example.test";
		usuarioRepository.save(UsuarioEntity.builder()
				.nombreCompleto("Operario de prueba")
				.correoElectronico(correo)
				.contrasenaHash(passwordEncoder.encode("Password123"))
				.rol(UsuarioRol.OPERARIO)
				.build());
		String token = authService.iniciarSesion(new LoginRequest(correo, "Password123")).accessToken();

		mockMvc.perform(get("/api/reservas/mis")
						.header("Authorization", "Bearer " + token))
				.andExpect(status().isOk())
				.andExpect(content().json("[]"));
		mockMvc.perform(get("/api/usuarios")
						.header("Authorization", "Bearer " + token))
				.andExpect(status().isForbidden());
		mockMvc.perform(get("/api/reservas/usuario/1")
						.header("Authorization", "Bearer " + token))
				.andExpect(status().isForbidden());
		mockMvc.perform(get("/api/reservas/999999")
						.header("Authorization", "Bearer " + token))
				.andExpect(status().isNotFound());
		mockMvc.perform(post("/api/peliculas")
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content("{}"))
				.andExpect(status().isForbidden());
	}
}
