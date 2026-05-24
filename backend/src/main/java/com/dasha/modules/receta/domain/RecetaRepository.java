package com.dasha.modules.receta.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RecetaRepository extends JpaRepository<Receta, Long> {
    List<Receta> findByEmpresaIdOrderByCreatedAtDesc(Long empresaId);
}
