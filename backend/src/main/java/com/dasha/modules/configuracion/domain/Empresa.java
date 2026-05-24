package com.dasha.modules.configuracion.domain;

import com.dasha.shared.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "empresas")
@Getter
@Setter
@NoArgsConstructor
public class Empresa extends BaseEntity {

    @Column(nullable = false)
    private String nombre;

    @Column(name = "razon_social")
    private String razonSocial;

    @Column(unique = true, length = 11)
    private String ruc;

    private String direccion;

    private String telefono;

    private String email;

    @Column(nullable = false)
    private Boolean activo = true;
}
