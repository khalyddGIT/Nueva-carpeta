package com.dasha.modules.dashboard.api;

import com.dasha.auth.infra.UserPrincipal;
import com.dasha.modules.dashboard.dto.DashboardResponse;
import com.dasha.modules.dashboard.service.DashboardService;
import com.dasha.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<ApiResponse<DashboardResponse>> obtener(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(name = "empresa_id", required = false) Long empresaId) {
        Long eid = empresaId != null ? empresaId : user.empresaId();
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.obtenerDashboard(eid)));
    }
}
