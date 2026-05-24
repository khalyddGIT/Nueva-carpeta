package com.dasha.modules.producto.service;

import com.dasha.modules.producto.domain.Producto;
import com.dasha.modules.producto.domain.ProductoRepository;
import com.dasha.modules.producto.dto.ProductoRequest;
import com.dasha.modules.producto.dto.ProductoResponse;
import com.dasha.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;

    public List<ProductoResponse> listar(Long empresaId, String search, Long categoriaId, Boolean sinImagen) {
        return productoRepository.buscar(empresaId, search, categoriaId, sinImagen)
                .stream()
                .map(ProductoResponse::fromEntity)
                .toList();
    }

    public ProductoResponse obtener(Long id) {
        Producto p = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", id));
        return ProductoResponse.fromEntity(p);
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest request) {
        Producto p = new Producto();
        p.setCodigo(request.codigo());
        p.setNombre(request.nombre());
        p.setDescripcion(request.descripcion());
        p.setPrecio(request.precio());
        p.setStock(request.stock() != null ? request.stock() : 0);
        p.setStockMinimo(request.stockMinimo() != null ? request.stockMinimo() : 5);
        p.setCategoriaId(request.categoriaId());
        p.setImagen(request.imagen());
        p.setEmpresaId(request.empresaId());
        p.setVencimiento(request.vencimiento());
        p.setActivo(true);
        return ProductoResponse.fromEntity(productoRepository.save(p));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        Producto p = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", id));
        p.setCodigo(request.codigo());
        p.setNombre(request.nombre());
        p.setDescripcion(request.descripcion());
        p.setPrecio(request.precio());
        p.setStock(request.stock() != null ? request.stock() : p.getStock());
        p.setStockMinimo(request.stockMinimo() != null ? request.stockMinimo() : p.getStockMinimo());
        p.setCategoriaId(request.categoriaId());
        p.setImagen(request.imagen());
        p.setVencimiento(request.vencimiento());
        return ProductoResponse.fromEntity(productoRepository.save(p));
    }

    @Transactional
    public void eliminar(Long id) {
        if (!productoRepository.existsById(id)) {
            throw new ResourceNotFoundException("Producto", id);
        }
        productoRepository.deleteById(id);
    }

    public List<Producto> buscarStockBajo(Long empresaId) {
        return productoRepository.findByEmpresaIdAndStockLessThanEqualOrderByStockAsc(empresaId, 5);
    }

    public List<Producto> buscarProximosAVencer(Long empresaId) {
        return productoRepository.findProximosAVencer(empresaId, java.time.LocalDate.now().plusDays(30));
    }
}
