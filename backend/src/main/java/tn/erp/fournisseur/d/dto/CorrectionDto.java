package tn.erp.fournisseur.d.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.util.List;

public record CorrectionDto(
        @NotNull @Positive BigDecimal montant,
        @NotEmpty @Valid List<LigneFactureCreationDto> lignes) { }