package com.dasha.modules.dashboard.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        BigDecimal ventasHoy,
        BigDecimal ventasMes,
        long totalProductos,
        long totalClientes,
        long stockBajo,
        long proximosVencer,
        List<ProductoAlerta> productosBajoStock,
        List<ProductoAlerta> productosPorVencer,
        List<VentaReciente> ultimasVentas
) {
    public record ProductoAlerta(Long id, String nombre, Integer stock, Integer stockMinimo, String vencimiento) {}
    public record VentaReciente(Long id, BigDecimal total, int itemsCount, String creadoEn) {}
}
