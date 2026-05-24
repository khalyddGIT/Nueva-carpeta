package com.dasha.modules.venta.dto;

import com.dasha.modules.venta.domain.Venta;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record VentaResponse(
        Long id,
        BigDecimal subtotal,
        BigDecimal igv,
        BigDecimal total,
        String tipoPago,
        Long empresaId,
        LocalDateTime createdAt,
        List<ItemResponse> items
) {
    public record ItemResponse(Long productoId, String productoNombre, Integer cantidad, BigDecimal precio) {}

    public static VentaResponse fromEntity(Venta venta, List<ItemResponse> items) {
        return new VentaResponse(
                venta.getId(), venta.getSubtotal(), venta.getIgv(),
                venta.getTotal(), venta.getTipoPago(), venta.getEmpresaId(),
                venta.getCreatedAt(), items
        );
    }
}
