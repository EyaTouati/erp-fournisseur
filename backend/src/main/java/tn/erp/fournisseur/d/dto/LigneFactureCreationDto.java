package tn.erp.fournisseur.d.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record LigneFactureCreationDto(
        @NotNull Long produitId,
        @NotNull @Positive Integer quantite,
        @NotNull @Positive BigDecimal prixUnitaire) { }