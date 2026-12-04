package tn.erp.fournisseur.commun.integration;

import java.time.LocalDateTime;

/** Une ligne du journal des échanges avec le module Stock. sens = ENTREE (envoyée par nous) ou SORTIE (reçue). */
public record MouvementStockDto(Long id, Long produitId, String produitReference, String produitLibelle,
                                Integer quantite, String sens, String source, Long sourceId,
                                LocalDateTime dateMouvement) {

    public static MouvementStockDto de(MouvementStock m) {
        String sens = StockService.SORTIE_SIMULEE.equals(m.getSource()) ? "SORTIE" : "ENTREE";
        return new MouvementStockDto(m.getId(), m.getProduit().getId(), m.getProduit().getReference(),
                m.getProduit().getLibelle(), m.getQuantite(), sens, m.getSource(), m.getSourceId(),
                m.getDateMouvement());
    }
}
