package edu.mtisw.autofixbackend.dtos;

import edu.mtisw.autofixbackend.entities.EngineType;
import edu.mtisw.autofixbackend.entities.VehicleEntity;
import edu.mtisw.autofixbackend.entities.VehicleType;

// Datos que recibe la API para registrar/editar un vehículo (HU1). Se separa de la entidad JPA
// para no exponer el modelo persistente en la capa web.
public record VehicleRequest(Long id, String plate, String brand, String model, VehicleType vehicleType,
                             int manufactureYear, EngineType engineType, int seats) {

    public VehicleEntity toEntity() {
        return new VehicleEntity(id, plate, brand, model, vehicleType, manufactureYear, engineType, seats);
    }
}
