package tn.erp.fournisseur.commun.integration;

import java.math.BigDecimal;

/** Indicateurs de la page « Échanges avec les autres modules ». */
public record ResumeIntegrationDto(long entreesStock, long quantiteEntree, long sortiesSimulees,
                                   long produitsEnAlerte, long ecrituresEnvoyees,
                                   BigDecimal montantFacturesValidees, BigDecimal montantPaiements) {
}
