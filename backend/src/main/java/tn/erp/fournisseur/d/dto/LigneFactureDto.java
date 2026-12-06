package tn.erp.fournisseur.d.dto;

import java.math.BigDecimal;
import tn.erp.fournisseur.d.entity.LigneFacture;

public record LigneFactureDto(Long id, Long produitId, Integer quantite, BigDecimal prixUnitaire) {
    public static LigneFactureDto de(LigneFacture l) {
        return new LigneFactureDto(l.getId(), l.getProduitId(), l.getQuantite(), l.getPrixUnitaire());
    }
}