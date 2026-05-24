package com.dasha.modules.receta.dto;

import com.dasha.modules.receta.domain.Receta;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record RecetaResponse(
        Long id, String codigo, String pacienteNombre, String pacienteDni,
        String descripcion, LocalDate fechaReceta, String medicoNombre,
        Long empresaId, Boolean activo, LocalDateTime createdAt
) {
    public static RecetaResponse fromEntity(Receta r) {
        return new RecetaResponse(r.getId(), r.getCodigo(), r.getPacienteNombre(),
                r.getPacienteDni(), r.getDescripcion(), r.getFechaReceta(),
                r.getMedicoNombre(), r.getEmpresaId(), r.getActivo(), r.getCreatedAt());
    }
}
