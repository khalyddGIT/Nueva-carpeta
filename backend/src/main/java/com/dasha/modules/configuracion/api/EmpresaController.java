package com.dasha.modules.configuracion.api;

import com.dasha.modules.configuracion.domain.Empresa;
import com.dasha.modules.configuracion.domain.EmpresaRepository;
import com.dasha.modules.configuracion.dto.EmpresaRequest;
import com.dasha.modules.configuracion.dto.EmpresaResponse;
import com.dasha.shared.dto.ApiResponse;
import com.dasha.shared.exception.ResourceNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/empresas")
@RequiredArgsConstructor
public class EmpresaController {

    private final EmpresaRepository empresaRepository;

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EmpresaResponse>> obtener(@PathVariable Long id) {
        Empresa e = empresaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", id));
        return ResponseEntity.ok(ApiResponse.ok(EmpresaResponse.fromEntity(e)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<EmpresaResponse>> actualizar(
            @PathVariable Long id, @Valid @RequestBody EmpresaRequest request) {
        Empresa e = empresaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", id));
        e.setNombre(request.nombre());
        e.setRazonSocial(request.razonSocial());
        e.setRuc(request.ruc());
        e.setDireccion(request.direccion());
        e.setTelefono(request.telefono());
        e.setEmail(request.email());
        return ResponseEntity.ok(ApiResponse.ok("Empresa actualizada exitosamente",
                EmpresaResponse.fromEntity(empresaRepository.save(e))));
    }
}
