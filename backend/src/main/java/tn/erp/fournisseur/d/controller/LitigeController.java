package tn.erp.fournisseur.d.controller;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.erp.fournisseur.d.dto.LitigeDto;
import tn.erp.fournisseur.d.entity.StatutLitige;
import tn.erp.fournisseur.d.service.LitigeService;

@RestController
@RequestMapping("/api/d")
@PreAuthorize("hasRole('COMPTABLE')")
public class LitigeController {

    private final LitigeService service;

    public LitigeController(LitigeService service) {
        this.service = service;
    }

    @GetMapping("/litiges")
    public List<LitigeDto> lister(@RequestParam(required = false) StatutLitige statut) {
        return service.lister(statut);
    }
}