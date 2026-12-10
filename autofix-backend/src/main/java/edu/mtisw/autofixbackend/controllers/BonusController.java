package edu.mtisw.autofixbackend.controllers;

import edu.mtisw.autofixbackend.dtos.BonusEmailRequest;
import edu.mtisw.autofixbackend.dtos.BonusRequest;
import edu.mtisw.autofixbackend.entities.BonusEntity;
import edu.mtisw.autofixbackend.services.BonusService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Bonos TopCar: todos pueden consultarlos (para aplicarlos en HU2); solo ADMIN los administra
@RestController
@RequestMapping("/api/v1/bonuses")
public class BonusController {
    private final BonusService bonusService;

    public BonusController(BonusService bonusService) {
        this.bonusService = bonusService;
    }

    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    @GetMapping("/")
    public ResponseEntity<List<BonusEntity>> listBonuses() {
        return ResponseEntity.ok(bonusService.getBonuses());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/")
    public ResponseEntity<BonusEntity> saveBonus(@RequestBody BonusRequest bonus) {
        return ResponseEntity.ok(bonusService.saveBonus(bonus.toEntity()));
    }

    // Body: {"text": "- Toyota: 5 bonos de 70.000 pesos ...", "year": 2026, "month": 10}
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/email")
    public ResponseEntity<List<BonusEntity>> registerFromEmail(@RequestBody BonusEmailRequest body) {
        return ResponseEntity.ok(bonusService.registerFromEmail(body.text(), body.year(), body.month()));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBonus(@PathVariable Long id) {
        bonusService.deleteBonus(id);
        return ResponseEntity.noContent().build();
    }
}
