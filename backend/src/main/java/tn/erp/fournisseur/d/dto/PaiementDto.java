package tn.erp.fournisseur.d.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import tn.erp.fournisseur.d.entity.Paiement;

public record PaiementDto(Long id, Long factureId, BigDecimal montant, LocalDate datePaiement,
                          String mode, String reference, String payePar) {
    public static PaiementDto de(Paiement p) {
        return new PaiementDto(p.getId(), p.getFacture().getId(), p.getMontant(),
                p.getDatePaiement(), p.getMode().name(), p.getReference(), p.getPayePar());
    }
}