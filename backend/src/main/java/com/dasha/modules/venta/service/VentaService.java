package com.dasha.modules.venta.service;

import com.dasha.modules.producto.domain.Producto;
import com.dasha.modules.producto.domain.ProductoRepository;
import com.dasha.modules.venta.domain.*;
import com.dasha.modules.venta.dto.VentaRequest;
import com.dasha.modules.venta.dto.VentaResponse;
import com.dasha.shared.exception.BusinessException;
import com.dasha.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VentaService {

    private final VentaRepository ventaRepository;
    private final VentaDetalleRepository ventaDetalleRepository;
    private final ProductoRepository productoRepository;

    @Transactional
    public VentaResponse registrar(VentaRequest request, Long usuarioId) {
        List<VentaResponse.ItemResponse> itemsResponse = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (var item : request.items()) {
            Producto p = productoRepository.findById(item.productoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Producto", item.productoId()));

            if (p.getStock() < item.cantidad()) {
                throw new BusinessException("Stock insuficiente para " + p.getNombre()
                        + " (disponible: " + p.getStock() + ", solicitado: " + item.cantidad() + ")");
            }

            p.setStock(p.getStock() - item.cantidad());
            productoRepository.save(p);

            BigDecimal lineTotal = item.precio().multiply(BigDecimal.valueOf(item.cantidad()));
            subtotal = subtotal.add(lineTotal);

            itemsResponse.add(new VentaResponse.ItemResponse(
                    p.getId(), p.getNombre(), item.cantidad(), item.precio()));
        }

        BigDecimal igv = subtotal.multiply(BigDecimal.valueOf(0.18)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(igv);

        Venta venta = new Venta();
        venta.setSubtotal(subtotal);
        venta.setIgv(igv);
        venta.setTotal(total);
        venta.setTipoPago(request.tipoPago());
        venta.setUsuarioId(usuarioId);
        venta.setEmpresaId(request.empresaId());
        Venta savedVenta = ventaRepository.save(venta);

        for (var item : request.items()) {
            VentaDetalle detalle = new VentaDetalle();
            detalle.setVentaId(savedVenta.getId());
            detalle.setProductoId(item.productoId());
            detalle.setCantidad(item.cantidad());
            detalle.setPrecio(item.precio());
            ventaDetalleRepository.save(detalle);
        }

        return VentaResponse.fromEntity(savedVenta, itemsResponse);
    }

    public List<VentaResponse> ultimasVentas(Long empresaId) {
        return ventaRepository.findTop10ByEmpresaIdOrderByCreatedAtDesc(empresaId).stream()
                .map(v -> {
                    var detalles = ventaDetalleRepository.findByVentaId(v.getId()).stream()
                            .map(d -> {
                                String nombre = productoRepository.findById(d.getProductoId())
                                        .map(Producto::getNombre).orElse("Producto");
                                return new VentaResponse.ItemResponse(
                                        d.getProductoId(), nombre, d.getCantidad(), d.getPrecio());
                            }).toList();
                    return VentaResponse.fromEntity(v, detalles);
                }).toList();
    }
}
