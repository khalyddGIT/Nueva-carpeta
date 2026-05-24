package com.dasha.modules.venta.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VentaRepository extends JpaRepository<Venta, Long> {
    List<Venta> findTop10ByEmpresaIdOrderByCreatedAtDesc(Long empresaId);
    long countByEmpresaId(Long empresaId);
}
