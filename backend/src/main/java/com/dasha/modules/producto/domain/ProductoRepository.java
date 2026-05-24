package com.dasha.modules.producto.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findByEmpresaIdOrderByNombreAsc(Long empresaId);

    @Query("""
            SELECT p FROM Producto p WHERE p.empresaId = :empresaId
            AND (:search IS NULL OR LOWER(p.nombre) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(p.codigo) LIKE LOWER(CONCAT('%', :search, '%')))
            AND (:categoriaId IS NULL OR p.categoriaId = :categoriaId)
            AND (:sinImagen IS NULL OR (:sinImagen = true AND p.imagen IS NULL))
            ORDER BY p.nombre ASC
            """)
    List<Producto> buscar(
            @Param("empresaId") Long empresaId,
            @Param("search") String search,
            @Param("categoriaId") Long categoriaId,
            @Param("sinImagen") Boolean sinImagen);

    List<Producto> findByEmpresaIdAndStockLessThanEqualOrderByStockAsc(Long empresaId, Integer stockMinimo);

    @Query("SELECT p FROM Producto p WHERE p.empresaId = :empresaId AND p.vencimiento IS NOT NULL AND p.vencimiento BETWEEN CURRENT_DATE AND :limite ORDER BY p.vencimiento ASC")
    List<Producto> findProximosAVencer(@Param("empresaId") Long empresaId, @Param("limite") java.time.LocalDate limite);
}
