package com.dasha.modules.reniec.api;

import com.dasha.modules.reniec.dto.ReniecResponse;
import com.dasha.modules.reniec.service.ReniecService;
import com.dasha.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reniec")
@RequiredArgsConstructor
public class ReniecController {

    private final ReniecService reniecService;

    @GetMapping("/{dni}")
    public ResponseEntity<ApiResponse<ReniecResponse>> consultar(@PathVariable String dni) {
        ReniecResponse response = reniecService.consultar(dni);
        if (response == null) {
            return ResponseEntity.ok(ApiResponse.error("No se pudo consultar el DNI"));
        }
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
