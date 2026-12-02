package com.project.cinerama.persistence.repository;

import com.project.cinerama.persistence.entity.AsientoEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AsientoRepository extends JpaRepository<AsientoEntity, Integer> {

    /**
     * Busca todos los asientos de una sala.
     * Usado para mostrar el mapa de asientos (RF-09) y para validar RN-04.
     */
    List<AsientoEntity> findBySalaId(Integer salaId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM AsientoEntity a WHERE a.id IN :ids ORDER BY a.id")
    List<AsientoEntity> findAllByIdsForUpdate(@Param("ids") List<Integer> ids);

    /**
     * Cuenta los asientos registrados de una sala.
     * Útil para validar que total_asientos == cantidad registrada (RN-04).
     */
    long countBySalaId(Integer salaId);
}
