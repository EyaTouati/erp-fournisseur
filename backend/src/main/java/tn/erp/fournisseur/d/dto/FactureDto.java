package tn.erp.fournisseur.d.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import tn.erp.fournisseur.d.entity.Facture;

public record FactureDto(Long id, Long fournisseurId, Long commandeId, String numero,
                         LocalDate dateFacture, BigDecimal montant, String statut,
                         LocalDateTime dateEnregistrement, BigDecimal resteAPayer,
                         List<LigneFactureDto> lignes) {
    public static FactureDto de(Facture f, BigDecimal totalPaye) {
        return new FactureDto(f.getId(), f.getFournisseurId(), f.getCommandeId(), f.getNumero(),
                f.getDateFacture(), f.getMontant(), f.getStatut().name(),
                f.getDateEnregistrement(), f.getMontant().subtract(totalPaye),
                f.getLignes().stream().map(LigneFactureDto::de).toList());
    }
}