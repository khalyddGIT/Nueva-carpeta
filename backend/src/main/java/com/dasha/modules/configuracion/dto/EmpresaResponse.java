package com.dasha.modules.configuracion.dto;

import com.dasha.modules.configuracion.domain.Empresa;

public record EmpresaResponse(
        Long id, String nombre, String razonSocial, String ruc,
        String direccion, String telefono, String email, Boolean activo
) {
    public static EmpresaResponse fromEntity(Empresa e) {
        return new EmpresaResponse(e.getId(), e.getNombre(), e.getRazonSocial(),
                e.getRuc(), e.getDireccion(), e.getTelefono(), e.getEmail(), e.getActivo());
    }
}
