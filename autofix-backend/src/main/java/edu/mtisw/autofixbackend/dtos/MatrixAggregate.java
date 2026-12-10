package edu.mtisw.autofixbackend.dtos;

// Fila agregada por la base de datos para los reportes R2 y R4:
// (tipo de reparación, columna del reporte) -> cantidad de reparaciones y monto total
public interface MatrixAggregate {
    Integer getRepairType();

    Enum<?> getColumnKey();

    Long getCount();

    Long getAmount();
}
