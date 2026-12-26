package com.talentlens.backend.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class AuthController {

    record Credentials(@NotBlank @Email String email,
                       @NotBlank @Size(min = 8, max = 72) String password, String role) {}

    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder encoder;
    @org.springframework.beans.factory.annotation.Value("${app.registration.enabled:false}")
    private boolean registrationEnabled;

    AuthController(UserRepository users, PasswordEncoder passwords, JwtEncoder encoder) {
        this.users = users;
        this.passwords = passwords;
        this.encoder = encoder;
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    void register(@Valid @RequestBody Credentials c) {
        String role = "RECRUITER".equals(c.role()) ? "RECRUITER" : "CANDIDATE";
        if (role.equals("RECRUITER") && !registrationEnabled) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        String email = c.email().toLowerCase();
        if (users.findByEmail(email).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        users.save(new User(email, passwords.encode(c.password()), role));
    }

    @PostMapping("/auth/login")
    Map<String, String> login(@Valid @RequestBody Credentials c) {
        User user = users.findByEmail(c.email().toLowerCase())
            .filter(u -> passwords.matches(c.password(), u.getPasswordHash()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        var claims = JwtClaimsSet.builder()
            .subject(user.getId().toString()).claim("role", user.getRole())
            .issuedAt(Instant.now())
            .expiresAt(Instant.now().plus(2, ChronoUnit.HOURS))
            .build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return Map.of("token", token, "role", user.getRole());
    }

    @GetMapping("/me")
    Map<String, String> me(@AuthenticationPrincipal Jwt jwt) {
        return Map.of("userId", jwt.getSubject());
    }
}
