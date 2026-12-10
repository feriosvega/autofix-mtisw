package edu.mtisw.autofixbackend.dtos;

// Una reparación seleccionada (1..11). El precio lo calcula el backend según el tipo de motor.
public record RepairDetailRequest(int repairType) {
}
