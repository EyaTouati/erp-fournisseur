package tn.erp.fournisseur.d.dto;

import java.math.BigDecimal;
import java.util.List;

public record ConcordanceDto(Long factureId, boolean ok, List<Ligne> lignes, List<String> ecarts) {
    public record Ligne(Long produitId, int quantiteCommandee, int quantiteRecue,
                        int quantiteFacturee, BigDecimal prixCommande, BigDecimal prixFacture,
                        boolean ok) { }
}