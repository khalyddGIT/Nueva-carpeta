package com.dasha.modules.dashboard.service;

import com.dasha.modules.dashboard.dto.DashboardResponse;
import com.dasha.modules.producto.domain.ProductoRepository;
import com.dasha.modules.venta.domain.Venta;
import com.dasha.modules.venta.domain.VentaDetalleRepository;
import com.dasha.modules.venta.domain.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final VentaRepository ventaRepository;
    private final VentaDetalleRepository ventaDetalleRepository;
    private final ProductoRepository productoRepository;

    public DashboardResponse obtenerDashboard(Long empresaId) {
        BigDecimal ventasHoy = BigDecimal.ZERO;
        BigDecimal ventasMes = BigDecimal.ZERO;
        LocalDate hoy = LocalDate.now();
        LocalDate inicioMes = hoy.withDayOfMonth(1);

        List<Venta> todas = ventaRepository.findTop10ByEmpresaIdOrderByCreatedAtDesc(empresaId);
        long totalProductos = productoRepository.findByEmpresaIdOrderByNombreAsc(empresaId).size();

        for (Venta v : todas) {
            LocalDate fecha = v.getCreatedAt().toLocalDate();
            if (fecha.equals(hoy)) ventasHoy = ventasHoy.add(v.getTotal());
            if (!fecha.isBefore(inicioMes)) ventasMes = ventasMes.add(v.getTotal());
        }

        var stockBajo = productoRepository.findByEmpresaIdAndStockLessThanEqualOrderByStockAsc(empresaId, 5);
        var proximosVencer = productoRepository.findProximosAVencer(empresaId, hoy.plusDays(30));

        Map<Long, Integer> itemsCountMap = todas.stream()
                .collect(Collectors.toMap(Venta::getId, v -> ventaDetalleRepository.findByVentaId(v.getId()).size()));

        var recientes = todas.stream().limit(5).map(v -> new DashboardResponse.VentaReciente(
                v.getId(), v.getTotal(),
                itemsCountMap.getOrDefault(v.getId(), 0),
                v.getCreatedAt().format(DateTimeFormatter.ofPattern("dd/MM HH:mm"))
        )).toList();

        var bajoStock = stockBajo.stream().limit(5).map(p ->
                new DashboardResponse.ProductoAlerta(p.getId(), p.getNombre(), p.getStock(), p.getStockMinimo(), null)
        ).toList();

        var porVencer = proximosVencer.stream().limit(5).map(p ->
                new DashboardResponse.ProductoAlerta(p.getId(), p.getNombre(), p.getStock(), p.getStockMinimo(),
                        p.getVencimiento() != null ? p.getVencimiento().toString() : null)
        ).toList();

        return new DashboardResponse(
                ventasHoy, ventasMes, totalProductos, 0,
                stockBajo.size(), proximosVencer.size(),
                bajoStock, porVencer, recientes
        );
    }
}
