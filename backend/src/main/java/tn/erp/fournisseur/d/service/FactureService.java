package tn.erp.fournisseur.d.service;

import java.math.BigDecimal;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.erp.fournisseur.c.entity.Commande;
import tn.erp.fournisseur.c.entity.LigneCommande;
import tn.erp.fournisseur.c.service.CommandeService;
import tn.erp.fournisseur.commun.erreurs.IntrouvableException;
import tn.erp.fournisseur.commun.erreurs.RegleGestionException;
import tn.erp.fournisseur.commun.integration.ComptaService;
import tn.erp.fournisseur.commun.securite.UtilisateurCourant;
import tn.erp.fournisseur.commun.workflow.WorkflowService;
import tn.erp.fournisseur.d.dto.*;
import tn.erp.fournisseur.d.entity.*;
import tn.erp.fournisseur.d.repository.*;

@Service
public class FactureService {

    private final FactureRepository factures;
    private final PaiementRepository paiements;
    private final LitigeRepository litiges;
    private final CommandeService commandes;
    private final ComptaService compta;
    private final WorkflowService workflow;
    private final UtilisateurCourant utilisateur;

    public FactureService(FactureRepository factures, PaiementRepository paiements,
                          LitigeRepository litiges, CommandeService commandes,
                          ComptaService compta, WorkflowService workflow,
                          UtilisateurCourant utilisateur) {
        this.factures = factures;
        this.paiements = paiements;
        this.litiges = litiges;
        this.commandes = commandes;
        this.compta = compta;
        this.workflow = workflow;
        this.utilisateur = utilisateur;
    }

    @Transactional(readOnly = true)
    public List<CommandeAFacturerDto> commandesAFacturer() {
        return commandes.commandesAFacturer().stream()
                .map(c -> new CommandeAFacturerDto(c.getId(), c.getFournisseurId(), c.getMontantTotal(),
                        c.getLignes().stream()
                                .map(l -> new CommandeAFacturerDto.Ligne(l.getProduitId(),
                                        l.getQuantiteRecue(), l.getPrixUnitaire()))
                                .toList()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FactureDto> lister(StatutFacture statut) {
        List<Facture> liste = (statut == null) ? factures.findAll() : factures.findByStatut(statut);
        return liste.stream().map(f -> FactureDto.de(f, paiements.totalPaye(f.getId()))).toList();
    }

    @Transactional(readOnly = true)
    public FactureDto lire(Long id) {
        Facture f = trouver(id);
        return FactureDto.de(f, paiements.totalPaye(f.getId()));
    }

    // ---- 1. Saisie (RG-D3, RG-D4) ----
    @Transactional
    public FactureDto saisir(FactureCreationDto dto) {
        Commande c = commandes.getCommandeReceptionnee(dto.commandeId());          // RG-D4
        if (factures.existsByFournisseurIdAndNumero(c.getFournisseurId(), dto.numero())) {
            throw new RegleGestionException("RG-D3", "Facture déjà enregistrée");  // RG-D3
        }
        Facture f = new Facture(c.getFournisseurId(), c.getId(), dto.numero(),
                dto.dateFacture(), dto.montant());
        for (LigneFactureCreationDto l : dto.lignes()) {
            f.ajouterLigne(new LigneFacture(l.produitId(), l.quantite(), l.prixUnitaire()));
        }
        f = factures.save(f);
        workflow.enregistrerCreation("FACTURE", f.getId(), "RECUE", utilisateur.nom());
        return FactureDto.de(f, BigDecimal.ZERO);
    }

    // ---- 2. Concordance à trois ----
    @Transactional(readOnly = true)
    public ConcordanceDto concordance(Long id) {
        return calculer(trouver(id));
    }

    // ---- 3. Vérifier (RECUE -> VERIFIEE ou EN_LITIGE) ----
    @Transactional
    public FactureDto verifier(Long id) {
        Facture f = trouver(id);
        ConcordanceDto conc = calculer(f);
        if (conc.ok()) {
            workflow.changerStatut("FACTURE", f.getId(), f.getStatut().name(), "VERIFIEE",
                    utilisateur.nom(), WorkflowService.ROLE_SYSTEME);
            f.setStatut(StatutFacture.VERIFIEE);
        } else {
            String motif = String.join(" ; ", conc.ecarts());
            if (motif.length() > 255) motif = motif.substring(0, 255);
            workflow.changerStatut("FACTURE", f.getId(), f.getStatut().name(), "EN_LITIGE",
                    utilisateur.nom(), WorkflowService.ROLE_SYSTEME, motif);
            f.setStatut(StatutFacture.EN_LITIGE);
            litiges.save(new Litige(f, motif));
        }
        return FactureDto.de(f, paiements.totalPaye(f.getId()));
    }

    // ---- 4. Corriger (EN_LITIGE), sans repasser par RG-D3 ----
    @Transactional
    public ConcordanceDto corriger(Long id, CorrectionDto dto) {
        Facture f = trouver(id);
        if (f.getStatut() != StatutFacture.EN_LITIGE) {
            throw new RegleGestionException("RG-D5", "Seule une facture en litige peut être corrigée");
        }
        f.viderLignes();
        for (LigneFactureCreationDto l : dto.lignes()) {
            f.ajouterLigne(new LigneFacture(l.produitId(), l.quantite(), l.prixUnitaire()));
        }
        f.setMontant(dto.montant());
        ConcordanceDto conc = calculer(f);
        if (conc.ok()) {
            workflow.changerStatut("FACTURE", f.getId(), "EN_LITIGE", "VERIFIEE",
                    utilisateur.nom(), utilisateur.role());
            f.setStatut(StatutFacture.VERIFIEE);
            litiges.findFirstByFactureIdAndStatut(f.getId(), StatutLitige.OUVERT)
                    .ifPresent(Litige::resoudre);
        }
        return conc;
    }

    // ---- 5. Valider (VERIFIEE -> VALIDEE) ----
    @Transactional
    public FactureDto valider(Long id) {
        Facture f = trouver(id);
        workflow.changerStatut("FACTURE", f.getId(), f.getStatut().name(), "VALIDEE",
                utilisateur.nom(), utilisateur.role());
        f.setStatut(StatutFacture.VALIDEE);
        commandes.marquerFacturee(f.getCommandeId(), utilisateur.nom());
        compta.envoyer("FACTURE_VALIDEE", f.getId(), f.getMontant());
        return FactureDto.de(f, paiements.totalPaye(f.getId()));
    }

    // ---- utilitaires ----
    private Facture trouver(Long id) {
        return factures.findById(id)
                .orElseThrow(() -> new IntrouvableException("Facture " + id + " introuvable"));
    }

    private ConcordanceDto calculer(Facture f) {
        Commande c = commandes.getCommandeReceptionnee(f.getCommandeId());

        Map<Long, Integer> commandee = new LinkedHashMap<>();
        Map<Long, Integer> recu = new HashMap<>();
        Map<Long, BigDecimal> prixCmd = new HashMap<>();
        for (LigneCommande l : c.getLignes()) {
            commandee.merge(l.getProduitId(), l.getQuantite(), Integer::sum);
            recu.merge(l.getProduitId(), l.getQuantiteRecue(), Integer::sum);
            prixCmd.putIfAbsent(l.getProduitId(), l.getPrixUnitaire());
        }

        Map<Long, Integer> facture = new LinkedHashMap<>();
        Map<Long, BigDecimal> prixFac = new HashMap<>();
        BigDecimal somme = BigDecimal.ZERO;
        for (LigneFacture l : f.getLignes()) {
            facture.merge(l.getProduitId(), l.getQuantite(), Integer::sum);
            prixFac.putIfAbsent(l.getProduitId(), l.getPrixUnitaire());
            somme = somme.add(l.getPrixUnitaire().multiply(BigDecimal.valueOf(l.getQuantite())));
        }

        Set<Long> produits = new LinkedHashSet<>(commandee.keySet());
        produits.addAll(facture.keySet());

        List<ConcordanceDto.Ligne> lignes = new ArrayList<>();
        List<String> ecarts = new ArrayList<>();
        for (Long p : produits) {
            int qc = commandee.getOrDefault(p, 0);
            int qr = recu.getOrDefault(p, 0);
            int qf = facture.getOrDefault(p, 0);
            BigDecimal pc = prixCmd.get(p);
            BigDecimal pf = prixFac.get(p);
            boolean qteOk = (qf == qr);
            boolean prixOk = (pf == null) || (pc != null && pc.compareTo(pf) == 0);
            if (!qteOk) {
                ecarts.add("Produit #" + p + " : quantité facturée " + qf + " au lieu de " + qr + " reçue");
            }
            if (!prixOk) {
                ecarts.add(pc == null
                        ? "Produit #" + p + " : absent de la commande"
                        : "Produit #" + p + " : prix facturé " + pf.stripTrailingZeros().toPlainString()
                        + " au lieu de " + pc.stripTrailingZeros().toPlainString());
            }
            lignes.add(new ConcordanceDto.Ligne(p, qc, qr, qf, pc, pf, qteOk && prixOk));
        }
        if (f.getMontant().compareTo(somme) != 0) {
            ecarts.add("Montant de la facture " + f.getMontant().stripTrailingZeros().toPlainString()
                    + " différent de la somme des lignes " + somme.stripTrailingZeros().toPlainString());
        }
        return new ConcordanceDto(f.getId(), ecarts.isEmpty(), lignes, ecarts);
    }
}