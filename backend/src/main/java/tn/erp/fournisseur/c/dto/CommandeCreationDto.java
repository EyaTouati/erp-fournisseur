package tn.erp.fournisseur.c.dto;

import jakarta.validation.constraints.NotNull;

public record CommandeCreationDto(@NotNull Long offreId) {
}
