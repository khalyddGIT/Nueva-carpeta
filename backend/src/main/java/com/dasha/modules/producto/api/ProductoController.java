package com.dasha.modules.producto.api;

import com.dasha.auth.infra.UserPrincipal;
import com.dasha.modules.producto.dto.ProductoRequest;
import com.dasha.modules.producto.dto.ProductoResponse;
import com.dasha.modules.producto.service.ProductoService;
import com.dasha.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductoResponse>>> listar(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "categoria_id", required = false) Long categoriaId,
            @RequestParam(name = "sin_imagen", required = false) Boolean sinImagen,
            @RequestParam(name = "empresa_id", required = false) Long empresaId) {

        Long eid = empresaId != null ? empresaId : user.empresaId();
        return ResponseEntity.ok(ApiResponse.ok(productoService.listar(eid, search, categoriaId, sinImagen)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductoResponse>> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(productoService.obtener(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProductoResponse>> crear(@Valid @RequestBody ProductoRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Producto creado exitosamente", productoService.crear(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductoResponse>> actualizar(
            @PathVariable Long id, @Valid @RequestBody ProductoRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Producto actualizado exitosamente", productoService.actualizar(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> eliminar(@PathVariable Long id) {
        productoService.eliminar(id);
        return ResponseEntity.ok(ApiResponse.ok("Producto eliminado exitosamente", null));
    }
}
