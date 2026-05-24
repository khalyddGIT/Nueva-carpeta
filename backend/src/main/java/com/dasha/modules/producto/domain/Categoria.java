package com.dasha.modules.producto.domain;

import com.dasha.shared.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "categorias")
@Getter
@Setter
@NoArgsConstructor
public class Categoria extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(name = "empresa_id", nullable = false)
    private Long empresaId;
}
