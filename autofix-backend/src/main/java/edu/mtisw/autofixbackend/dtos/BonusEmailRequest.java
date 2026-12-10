package edu.mtisw.autofixbackend.dtos;

// Texto del correo de TopCar con los bonos del mes: {"text": "- Toyota: 5 bonos de 70.000 pesos ...", "year": 2026, "month": 10}
public record BonusEmailRequest(String text, int year, int month) {
}
