package com.dasha.modules.producto.dto;

import com.dasha.modules.producto.domain.Producto;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ProductoResponse(
        Long id,
        String codigo,
        String nombre,
        String descripcion,
        BigDecimal precio,
        Integer stock,
        Integer stockMinimo,
        Long categoriaId,
        String categoriaNombre,
        String imagen,
        Long empresaId,
        Boolean activo,
        LocalDate vencimiento,
        LocalDateTime createdAt
) {
    public static ProductoResponse fromEntity(Producto p) {
        return new ProductoResponse(
                p.getId(), p.getCodigo(), p.getNombre(), p.getDescripcion(),
                p.getPrecio(), p.getStock(), p.getStockMinimo(),
                p.getCategoriaId(),
                p.getCategoria() != null ? p.getCategoria().getNombre() : null,
                p.getImagen(), p.getEmpresaId(), p.getActivo(),
                p.getVencimiento(), p.getCreatedAt()
        );
    }
}
