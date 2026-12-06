package tn.erp.fournisseur.d.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;
import tn.erp.fournisseur.d.entity.ModePaiement;

public record PaiementCreationDto(
        @NotNull @Positive BigDecimal montant,
        @NotNull LocalDate datePaiement,
        @NotNull ModePaiement mode,
        String reference) { }