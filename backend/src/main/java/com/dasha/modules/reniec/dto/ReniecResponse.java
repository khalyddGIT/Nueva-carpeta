package com.dasha.modules.reniec.dto;

public record ReniecResponse(
        String dni,
        String nombres,
        String apellidoPaterno,
        String apellidoMaterno,
        String codigoVerificacion
) {}
