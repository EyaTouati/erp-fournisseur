package tn.erp.fournisseur.b.dto;

import jakarta.validation.constraints.NotBlank;

public record MotifDto(@NotBlank String motif) { }