package com.dasha.modules.producto.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    List<Categoria> findByEmpresaIdOrderByNombreAsc(Long empresaId);
}
