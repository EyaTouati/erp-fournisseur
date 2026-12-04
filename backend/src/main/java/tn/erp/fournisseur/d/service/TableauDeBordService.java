package tn.erp.fournisseur.d.service;

import java.math.BigDecimal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.erp.fournisseur.d.dto.TableauDeBordDto;
import tn.erp.fournisseur.d.entity.Facture;
import tn.erp.fournisseur.d.entity.StatutFacture;
import tn.erp.fournisseur.d.repository.FactureRepository;
import tn.erp.fournisseur.d.repository.PaiementRepository;

@Service
public class TableauDeBordService {

    private final FactureRepository factures;
    private final PaiementRepository paiements;

    public TableauDeBordService(FactureRepository factures, PaiementRepository paiements) {
        this.factures = factures;
        this.paiements = paiements;
    }

    @Transactional(readOnly = true)
    public TableauDeBordDto calculer() {
        BigDecimal aPayer = BigDecimal.ZERO;
        BigDecimal enLitige = BigDecimal.ZERO;
        for (Facture f : factures.findAll()) {
            if (f.getStatut() == StatutFacture.VALIDEE) {
                aPayer = aPayer.add(f.getMontant().subtract(paiements.totalPaye(f.getId())));
            } else if (f.getStatut() == StatutFacture.EN_LITIGE) {
                enLitige = enLitige.add(f.getMontant());
            }
        }
        return new TableauDeBordDto(aPayer, enLitige, paiements.totalGeneral());
    }
}