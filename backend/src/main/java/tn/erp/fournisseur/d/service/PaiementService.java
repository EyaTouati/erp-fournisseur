package tn.erp.fournisseur.d.service;

import java.math.BigDecimal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.erp.fournisseur.c.service.CommandeService;
import tn.erp.fournisseur.commun.erreurs.IntrouvableException;
import tn.erp.fournisseur.commun.erreurs.RegleGestionException;
import tn.erp.fournisseur.commun.integration.ComptaService;
import tn.erp.fournisseur.commun.securite.UtilisateurCourant;
import tn.erp.fournisseur.commun.workflow.WorkflowService;
import tn.erp.fournisseur.d.dto.PaiementCreationDto;
import tn.erp.fournisseur.d.dto.PaiementDto;
import tn.erp.fournisseur.d.entity.Facture;
import tn.erp.fournisseur.d.entity.Paiement;
import tn.erp.fournisseur.d.entity.StatutFacture;
import tn.erp.fournisseur.d.repository.FactureRepository;
import tn.erp.fournisseur.d.repository.PaiementRepository;

@Service
public class PaiementService {

    private final PaiementRepository paiements;
    private final FactureRepository factures;
    private final CommandeService commandes;
    private final ComptaService compta;
    private final WorkflowService workflow;
    private final UtilisateurCourant utilisateur;

    public PaiementService(PaiementRepository paiements, FactureRepository factures,
                           CommandeService commandes, ComptaService compta,
                           WorkflowService workflow, UtilisateurCourant utilisateur) {
        this.paiements = paiements;
        this.factures = factures;
        this.commandes = commandes;
        this.compta = compta;
        this.workflow = workflow;
        this.utilisateur = utilisateur;
    }

    @Transactional
    public PaiementDto payer(Long factureId, PaiementCreationDto dto) {
        Facture f = factures.findById(factureId)
                .orElseThrow(() -> new IntrouvableException("Facture " + factureId + " introuvable"));

        if (f.getStatut() != StatutFacture.VALIDEE) {                                   // RG-D1
            throw new RegleGestionException("RG-D1", "Une facture ne se paie que si elle est validée");
        }
        BigDecimal dejaPaye = paiements.totalPaye(f.getId());
        BigDecimal total = dejaPaye.add(dto.montant());
        if (total.compareTo(f.getMontant()) > 0) {                                      // RG-D2
            throw new RegleGestionException("RG-D2", "Le total payé dépasse le montant de la facture");
        }

        Paiement p = paiements.save(new Paiement(f, dto.montant(), dto.datePaiement(),
                dto.mode(), dto.reference(), utilisateur.nom()));
        compta.envoyer("PAIEMENT", p.getId(), p.getMontant());

        if (total.compareTo(f.getMontant()) == 0) {                                     // tout est payé
            workflow.changerStatut("FACTURE", f.getId(), "VALIDEE", "PAYEE",
                    utilisateur.nom(), utilisateur.role());
            f.setStatut(StatutFacture.PAYEE);
            commandes.marquerPayee(f.getCommandeId(), utilisateur.nom());               // PAYEE puis CLOTUREE
        }
        return PaiementDto.de(p);
    }
}