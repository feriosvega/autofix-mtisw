package edu.mtisw.autofixbackend.dtos;

import edu.mtisw.autofixbackend.entities.BonusEntity;

// Bonos TopCar de una marca para un mes
public record BonusRequest(String brand, int bonusYear, int bonusMonth, int quantity, long amount) {

    public BonusEntity toEntity() {
        BonusEntity bonus = new BonusEntity();
        bonus.setBrand(brand);
        bonus.setBonusYear(bonusYear);
        bonus.setBonusMonth(bonusMonth);
        bonus.setQuantity(quantity);
        bonus.setAmount(amount);
        return bonus;
    }
}
