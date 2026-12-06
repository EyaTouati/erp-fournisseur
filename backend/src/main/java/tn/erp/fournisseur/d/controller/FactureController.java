package tn.erp.fournisseur.d.controller;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.erp.fournisseur.d.dto.*;
import tn.erp.fournisseur.d.entity.StatutFacture;
import tn.erp.fournisseur.d.service.FactureService;
import tn.erp.fournisseur.d.service.TableauDeBordService;

@RestController
@RequestMapping("/api/d")
@PreAuthorize("hasRole('COMPTABLE')")
public class FactureController {

    private final FactureService service;
    private final TableauDeBordService tableauDeBord;

    public FactureController(FactureService service, TableauDeBordService tableauDeBord) {
        this.service = service;
        this.tableauDeBord = tableauDeBord;
    }

    @GetMapping("/commandes-a-facturer")
    public List<CommandeAFacturerDto> commandesAFacturer() {
        return service.commandesAFacturer();
    }

    @GetMapping("/factures")
    public List<FactureDto> lister(@RequestParam(required = false) StatutFacture statut) {
        return service.lister(statut);
    }

    @GetMapping("/factures/{id}")
    public FactureDto lire(@PathVariable Long id) {
        return service.lire(id);
    }

    @PostMapping("/factures")
    @ResponseStatus(HttpStatus.CREATED)
    public FactureDto saisir(@Valid @RequestBody FactureCreationDto dto) {
        return service.saisir(dto);
    }

    @GetMapping("/factures/{id}/concordance")
    public ConcordanceDto concordance(@PathVariable Long id) {
        return service.concordance(id);
    }

    @PostMapping("/factures/{id}/verifier")
    public FactureDto verifier(@PathVariable Long id) {
        return service.verifier(id);
    }

    @PostMapping("/factures/{id}/corriger")
    public ConcordanceDto corriger(@PathVariable Long id, @Valid @RequestBody CorrectionDto dto) {
        return service.corriger(id, dto);
    }

    @PostMapping("/factures/{id}/valider")
    public FactureDto valider(@PathVariable Long id) {
        return service.valider(id);
    }

    @GetMapping("/tableau-de-bord")
    public TableauDeBordDto tableauDeBord() {
        return tableauDeBord.calculer();
    }
}