package com.dasha.modules.configuracion.dto;

public record EmpresaRequest(
        String nombre, String razonSocial, String ruc,
        String direccion, String telefono, String email
) {}
