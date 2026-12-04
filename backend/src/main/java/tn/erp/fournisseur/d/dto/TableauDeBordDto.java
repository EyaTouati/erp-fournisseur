package tn.erp.fournisseur.d.dto;

import java.math.BigDecimal;

public record TableauDeBordDto(BigDecimal aPayer, BigDecimal enLitige, BigDecimal payes) { }