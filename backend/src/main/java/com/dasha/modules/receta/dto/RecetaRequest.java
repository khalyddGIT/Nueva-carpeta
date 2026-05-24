package com.dasha.modules.receta.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record RecetaRequest(
        @NotBlank String codigo,
        @NotBlank String pacienteNombre,
        String pacienteDni,
        @NotBlank String descripcion,
        @NotNull LocalDate fechaReceta,
        String medicoNombre,
        @NotNull Long empresaId
) {}
