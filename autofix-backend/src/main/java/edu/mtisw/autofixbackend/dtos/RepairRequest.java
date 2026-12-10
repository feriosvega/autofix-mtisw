package edu.mtisw.autofixbackend.dtos;

import edu.mtisw.autofixbackend.entities.RepairDetailEntity;
import edu.mtisw.autofixbackend.entities.RepairEntity;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

// Datos que recibe la API para registrar/editar una reparación (HU2). Los montos (HU3) los calcula el backend.
public record RepairRequest(Long id, Long vehicleId, LocalDate entryDate, LocalTime entryTime,
                            LocalDate exitDate, LocalTime exitTime, LocalDate pickupDate, LocalTime pickupTime,
                            int mileage, boolean applyBonus, List<RepairDetailRequest> details) {

    public RepairEntity toEntity() {
        RepairEntity repair = new RepairEntity();
        repair.setId(id);
        repair.setVehicleId(vehicleId);
        repair.setEntryDate(entryDate);
        repair.setEntryTime(entryTime);
        repair.setExitDate(exitDate);
        repair.setExitTime(exitTime);
        repair.setPickupDate(pickupDate);
        repair.setPickupTime(pickupTime);
        repair.setMileage(mileage);
        repair.setApplyBonus(applyBonus);
        List<RepairDetailEntity> entities = new ArrayList<>();
        if (details != null) {
            for (RepairDetailRequest d : details) {
                RepairDetailEntity detail = new RepairDetailEntity();
                detail.setRepairType(d.repairType());
                entities.add(detail);
            }
        }
        repair.setDetails(entities);
        return repair;
    }
}
