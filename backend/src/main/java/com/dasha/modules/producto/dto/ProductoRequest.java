package com.dasha.modules.producto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ProductoRequest(
        @NotBlank String codigo,
        @NotBlank String nombre,
        String descripcion,
        @NotNull BigDecimal precio,
        Integer stock,
        Integer stockMinimo,
        Long categoriaId,
        String imagen,
        @NotNull Long empresaId,
        LocalDate vencimiento
) {}
