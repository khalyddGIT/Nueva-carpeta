package com.dasha.auth.dto;

import lombok.Builder;

@Builder
public record TokenResponse(
        String token,
        UserInfo user
) {
    @Builder
    public record UserInfo(
            Long id,
            String nombre,
            String email,
            Long empresaId,
            String rol
    ) {}
}
