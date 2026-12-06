package tn.erp.fournisseur.d.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.erp.fournisseur.d.dto.PaiementCreationDto;
import tn.erp.fournisseur.d.dto.PaiementDto;
import tn.erp.fournisseur.d.service.PaiementService;

@RestController
@RequestMapping("/api/d")
@PreAuthorize("hasRole('COMPTABLE')")
public class PaiementController {

    private final PaiementService service;

    public PaiementController(PaiementService service) {
        this.service = service;
    }

    @PostMapping("/factures/{id}/paiements")
    @ResponseStatus(HttpStatus.CREATED)
    public PaiementDto payer(@PathVariable Long id, @Valid @RequestBody PaiementCreationDto dto) {
        return service.payer(id, dto);
    }
}