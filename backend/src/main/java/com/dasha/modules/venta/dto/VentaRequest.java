package com.dasha.modules.venta.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public record VentaRequest(
        @NotEmpty List<@Valid VentaItem> items,
        @NotNull String tipoPago,
        @NotNull Long empresaId
) {
    public record VentaItem(
            @NotNull Long productoId,
            @NotNull Integer cantidad,
            @NotNull BigDecimal precio
    ) {}
}
