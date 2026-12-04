package tn.erp.fournisseur.commun.integration;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Une écriture envoyée au module Comptabilité, avec son accusé (numéro ECR-…). */
public record EcritureComptableDto(Long id, String numero, String type, Long referenceId, BigDecimal montant,
                                   LocalDateTime dateEcriture) {

    public static EcritureComptableDto de(EcritureComptable e) {
        return new EcritureComptableDto(e.getId(), e.getNumero(), e.getType(), e.getReferenceId(), e.getMontant(),
                e.getDateEcriture());
    }
}
