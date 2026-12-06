package tn.erp.fournisseur.commun.integration;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Échanges du Module Fournisseur avec les autres modules de l'ERP (simulés) :
 *  - Stock  -> nous : produits, niveaux de stock, alertes « stock bas », sorties (Ventes / Production) ;
 *  - nous   -> Stock : entrées après une réception conforme (C) ;
 *  - nous   -> Comptabilité : factures validées et paiements (D), avec accusé ECR-….
 */
@RestController
@RequestMapping("/api/integration")
public class IntegrationController {

    private final StockService stock;
    private final ComptaService compta;

    public IntegrationController(StockService stock, ComptaService compta) {
        this.stock = stock;
        this.compta = compta;
    }

    @GetMapping("/mouvements-stock")
    @PreAuthorize("hasAnyRole('DIRECTEUR', 'MAGASINIER', 'COMPTABLE', 'ACHATS')")
    @Transactional(readOnly = true)
    public List<MouvementStockDto> mouvementsStock() {
        return stock.journal().stream().map(MouvementStockDto::de).toList();
    }

    @GetMapping("/ecritures")
    @PreAuthorize("hasAnyRole('DIRECTEUR', 'COMPTABLE')")
    public List<EcritureComptableDto> ecritures() {
        return compta.journal().stream().map(EcritureComptableDto::de).toList();
    }

    /** Simulation d'un autre module (Ventes / Production) qui consomme du stock. */
    @PostMapping("/stock/sortie")
    @PreAuthorize("hasAnyRole('DIRECTEUR', 'MAGASINIER')")
    public ProduitDto sortieStock(@Valid @RequestBody SortieStockDto dto) {
        return ProduitDto.de(stock.sortieStock(dto.produitId(), dto.quantite()));
    }

    @GetMapping("/resume")
    @PreAuthorize("hasAnyRole('DIRECTEUR', 'MAGASINIER', 'COMPTABLE', 'ACHATS')")
    @Transactional(readOnly = true)
    public ResumeIntegrationDto resume() {
        List<MouvementStock> mouvements = stock.journal();
        List<MouvementStock> entrees = mouvements.stream()
                .filter(m -> StockService.RECEPTION.equals(m.getSource())).toList();
        List<EcritureComptable> ecritures = compta.journal();
        return new ResumeIntegrationDto(
                entrees.size(),
                entrees.stream().mapToLong(MouvementStock::getQuantite).sum(),
                mouvements.size() - entrees.size(),
                stock.produitsEnAlerte().size(),
                ecritures.size(),
                somme(ecritures, "FACTURE_VALIDEE"),
                somme(ecritures, "PAIEMENT"));
    }

    private static BigDecimal somme(List<EcritureComptable> ecritures, String type) {
        return ecritures.stream().filter(e -> type.equals(e.getType()))
                .map(EcritureComptable::getMontant).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
