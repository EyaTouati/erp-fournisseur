package tn.erp.fournisseur.d.dto;

import java.time.LocalDateTime;
import tn.erp.fournisseur.d.entity.Litige;

public record LitigeDto(Long id, Long factureId, String motif, String statut,
                        LocalDateTime dateOuverture, LocalDateTime dateResolution) {
    public static LitigeDto de(Litige l) {
        return new LitigeDto(l.getId(), l.getFacture().getId(), l.getMotif(),
                l.getStatut().name(), l.getDateOuverture(), l.getDateResolution());
    }
}