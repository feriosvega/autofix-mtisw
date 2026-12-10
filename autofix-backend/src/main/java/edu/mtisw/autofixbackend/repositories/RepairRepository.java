package edu.mtisw.autofixbackend.repositories;

import edu.mtisw.autofixbackend.dtos.MatrixAggregate;
import edu.mtisw.autofixbackend.entities.RepairEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface RepairRepository extends JpaRepository<RepairEntity, Long> {

    List<RepairEntity> findByVehicleIdOrderByEntryDateDesc(Long vehicleId);

    // Ingresos (reparaciones) dentro de un rango de fechas: base de los reportes R1..R4
    List<RepairEntity> findByEntryDateBetweenOrderByEntryDateAsc(LocalDate from, LocalDate to);

    // Nro. de reparaciones del vehículo en los últimos 12 meses (sin contar la reparación actual)
    @Query("SELECT COUNT(r) FROM RepairEntity r WHERE r.vehicleId = :vehicleId " +
            "AND r.entryDate >= :from AND r.entryDate <= :to AND r.id <> :excludeId")
    long countRepairsInPeriod(@Param("vehicleId") Long vehicleId,
                              @Param("from") LocalDate from,
                              @Param("to") LocalDate to,
                              @Param("excludeId") Long excludeId);

    // ¿El vehículo ya usó un bono en este mes? (solo un bono por vehículo)
    @Query("SELECT COUNT(r) FROM RepairEntity r WHERE r.vehicleId = :vehicleId AND r.applyBonus = true " +
            "AND r.bonusDiscount > 0 AND r.entryDate >= :from AND r.entryDate <= :to " +
            "AND r.id <> :excludeId")
    long countBonusesUsed(@Param("vehicleId") Long vehicleId,
                          @Param("from") LocalDate from,
                          @Param("to") LocalDate to,
                          @Param("excludeId") Long excludeId);

    boolean existsByVehicleId(Long vehicleId);

    // R2 y R4: la base de datos agrupa y suma en una sola consulta (evita cargar cada reparación con su
    // detalle y su vehículo, lo que generaba una consulta por reparación: problema N+1)
    @Query("SELECT d.repairType AS repairType, v.vehicleType AS columnKey, COUNT(d) AS count, SUM(d.price) AS amount " +
            "FROM RepairEntity r JOIN r.details d JOIN r.vehicle v " +
            "WHERE r.entryDate BETWEEN :from AND :to GROUP BY d.repairType, v.vehicleType")
    List<MatrixAggregate> sumDetailsByVehicleType(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT d.repairType AS repairType, v.engineType AS columnKey, COUNT(d) AS count, SUM(d.price) AS amount " +
            "FROM RepairEntity r JOIN r.details d JOIN r.vehicle v " +
            "WHERE r.entryDate BETWEEN :from AND :to GROUP BY d.repairType, v.engineType")
    List<MatrixAggregate> sumDetailsByEngineType(@Param("from") LocalDate from, @Param("to") LocalDate to);
}
