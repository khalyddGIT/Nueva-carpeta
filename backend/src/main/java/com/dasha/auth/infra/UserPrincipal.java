package com.dasha.auth.infra;

public record UserPrincipal(Long userId, String email, Long empresaId, String rol) {
}
