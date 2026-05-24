package com.dasha.modules.receta.api;

import com.dasha.auth.infra.UserPrincipal;
import com.dasha.modules.receta.dto.RecetaRequest;
import com.dasha.modules.receta.dto.RecetaResponse;
import com.dasha.modules.receta.service.RecetaService;
import com.dasha.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recetas")
@RequiredArgsConstructor
public class RecetaController {

    private final RecetaService recetaService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RecetaResponse>>> listar(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(name = "empresa_id", required = false) Long empresaId) {
        Long eid = empresaId != null ? empresaId : user.empresaId();
        return ResponseEntity.ok(ApiResponse.ok(recetaService.listar(eid)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RecetaResponse>> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(recetaService.obtener(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RecetaResponse>> crear(
            @Valid @RequestBody RecetaRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Receta creada exitosamente", recetaService.crear(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<RecetaResponse>> actualizar(
            @PathVariable Long id, @Valid @RequestBody RecetaRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Receta actualizada exitosamente", recetaService.actualizar(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> eliminar(@PathVariable Long id) {
        recetaService.eliminar(id);
        return ResponseEntity.ok(ApiResponse.<Void>ok("Receta eliminada exitosamente", null));
    }
}
