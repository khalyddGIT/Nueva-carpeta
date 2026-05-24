package com.dasha.auth.api;

import com.dasha.auth.domain.User;
import com.dasha.auth.dto.LoginRequest;
import com.dasha.auth.dto.TokenResponse;
import com.dasha.auth.infra.JwtUtils;
import com.dasha.auth.infra.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;
    private final PasswordEncoder passwordEncoder;

    public TokenResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadCredentialsException("Credenciales inválidas"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadCredentialsException("Credenciales inválidas");
        }

        if (!user.getActivo()) {
            throw new BadCredentialsException("Usuario desactivado");
        }

        String token = jwtUtils.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRol(),
                user.getEmpresaId()
        );

        var userInfo = TokenResponse.UserInfo.builder()
                .id(user.getId())
                .nombre(user.getNombre())
                .email(user.getEmail())
                .empresaId(user.getEmpresaId())
                .rol(user.getRol())
                .build();

        return TokenResponse.builder()
                .token(token)
                .user(userInfo)
                .build();
    }
}
