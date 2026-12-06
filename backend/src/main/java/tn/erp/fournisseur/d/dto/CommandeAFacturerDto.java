package tn.erp.fournisseur.d.dto;

import java.math.BigDecimal;
import java.util.List;

public record CommandeAFacturerDto(Long id, Long fournisseurId, BigDecimal montantTotal,
                                   List<Ligne> lignes) {
    public record Ligne(Long produitId, Integer quantiteRecue, BigDecimal prixUnitaire) { }
}