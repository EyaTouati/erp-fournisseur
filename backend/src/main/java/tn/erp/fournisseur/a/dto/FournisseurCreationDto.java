package tn.erp.fournisseur.a.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FournisseurCreationDto(
        @NotBlank
        @Size(max = 150)
        String nom,

        @NotBlank
        @Size(max = 30)
        String identifiantFiscal,

        @Size(max = 255)
        String adresse,

        @Size(max = 30)
        String telephone,

        @Email
        @Size(max = 150)
        String email,

        @Size(max = 100)
        String conditionsPaiement
) { }
