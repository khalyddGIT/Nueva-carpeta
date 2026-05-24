package com.dasha.modules.venta.api;

import com.dasha.auth.infra.UserPrincipal;
import com.dasha.modules.venta.dto.VentaRequest;
import com.dasha.modules.venta.dto.VentaResponse;
import com.dasha.modules.venta.service.VentaService;
import com.dasha.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ventas")
@RequiredArgsConstructor
public class VentaController {

    private final VentaService ventaService;

    @PostMapping
    public ResponseEntity<ApiResponse<VentaResponse>> registrar(
            @Valid @RequestBody VentaRequest request,
            @AuthenticationPrincipal UserPrincipal user) {
        VentaResponse response = ventaService.registrar(request, user.userId());
        return ResponseEntity.ok(ApiResponse.ok("Venta registrada exitosamente", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<VentaResponse>>> ultimasVentas(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(name = "empresa_id", required = false) Long empresaId) {
        Long eid = empresaId != null ? empresaId : user.empresaId();
        return ResponseEntity.ok(ApiResponse.ok(ventaService.ultimasVentas(eid)));
    }
}
