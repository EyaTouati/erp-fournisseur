package tn.erp.fournisseur.commun.integration;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/** Sortie de stock simulée (comme si le module Ventes ou Production consommait le produit). */
public record SortieStockDto(@NotNull Long produitId, @NotNull @Positive Integer quantite) {
}
