package tn.erp.fournisseur.d;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;
import tn.erp.fournisseur.c.entity.Commande;
import tn.erp.fournisseur.c.entity.LigneCommande;
import tn.erp.fournisseur.c.service.CommandeService;
import tn.erp.fournisseur.commun.erreurs.RegleGestionException;
import tn.erp.fournisseur.commun.integration.ComptaService;
import tn.erp.fournisseur.commun.securite.UtilisateurCourant;
import tn.erp.fournisseur.commun.workflow.WorkflowService;
import tn.erp.fournisseur.d.dto.*;
import tn.erp.fournisseur.d.entity.*;
import tn.erp.fournisseur.d.repository.*;
import tn.erp.fournisseur.d.service.FactureService;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class FactureServiceTest {

    @Mock FactureRepository factures;
    @Mock PaiementRepository paiements;
    @Mock LitigeRepository litiges;
    @Mock CommandeService commandes;
    @Mock ComptaService compta;
    @Mock WorkflowService workflow;
    @Mock UtilisateurCourant utilisateur;
    @InjectMocks FactureService service;

    // commande de 50 produits, qteRecue reçus, au prix donné
    private Commande commande(int qteRecue, String prix) {
        LigneCommande l = mock(LigneCommande.class);
        when(l.getProduitId()).thenReturn(1L);
        when(l.getQuantite()).thenReturn(50);
        when(l.getPrixUnitaire()).thenReturn(new BigDecimal(prix));
        when(l.getQuantiteRecue()).thenReturn(qteRecue);
        Commande c = mock(Commande.class);
        when(c.getId()).thenReturn(10L);
        when(c.getFournisseurId()).thenReturn(1L);
        when(c.getLignes()).thenReturn(List.of(l));
        when(commandes.getCommandeReceptionnee(10L)).thenReturn(c);
        when(commandes.getCommande(10L)).thenReturn(c);
        return c;
    }

    // facture n° 5 de 50 produits au prix donné
    private Facture facture(String prix, String montant) {
        Facture f = new Facture(1L, 10L, "F-1", LocalDate.now(), new BigDecimal(montant));
        f.ajouterLigne(new LigneFacture(1L, 50, new BigDecimal(prix)));
        ReflectionTestUtils.setField(f, "id", 5L);
        when(factures.findById(5L)).thenReturn(Optional.of(f));
        when(paiements.totalPaye(5L)).thenReturn(BigDecimal.ZERO);   // <-- LIGNE AJOUTÉE
        when(utilisateur.nom()).thenReturn("comptable");
        when(utilisateur.role()).thenReturn("COMPTABLE");
        return f;
    }

    private FactureCreationDto creation() {
        return new FactureCreationDto(10L, "F-1", LocalDate.now(), new BigDecimal("6000"),
                List.of(new LigneFactureCreationDto(1L, 50, new BigDecimal("120"))));
    }

    @Test
    void factureEnDoubleEstRefusee() {                                   // RG-D3
        commande(50, "120");
        when(factures.existsByFournisseurIdAndNumero(1L, "F-1")).thenReturn(true);
        RegleGestionException e = assertThrows(RegleGestionException.class,
                () -> service.saisir(creation()));
        assertEquals("RG-D3", e.getCode());
        verify(factures, never()).save(any());
    }

    @Test
    void factureSurCommandeNonRecueEstRefusee() {                        // RG-D4
        when(commandes.getCommandeReceptionnee(10L))
                .thenThrow(new RegleGestionException("RG-D4", "Commande non réceptionnée"));
        RegleGestionException e = assertThrows(RegleGestionException.class,
                () -> service.saisir(creation()));
        assertEquals("RG-D4", e.getCode());
        verify(factures, never()).save(any());
    }

    @Test
    void concordanceOkDonneVerifiee() {
        commande(50, "120");
        Facture f = facture("120", "6000");
        service.verifier(5L);
        assertEquals(StatutFacture.VERIFIEE, f.getStatut());
        verify(workflow).changerStatut("FACTURE", 5L, "RECUE", "VERIFIEE",
                "comptable", WorkflowService.ROLE_SYSTEME);
        verify(litiges, never()).save(any());
    }

    @Test
    void ecartDePrixDonneEnLitigeEtCreeUnLitige() {
        commande(50, "120");
        Facture f = facture("125", "6250");
        service.verifier(5L);
        assertEquals(StatutFacture.EN_LITIGE, f.getStatut());
        ArgumentCaptor<Litige> captor = ArgumentCaptor.forClass(Litige.class);
        verify(litiges).save(captor.capture());
        assertTrue(captor.getValue().getMotif().contains("125"));
    }

    @Test
    void ecartDeQuantiteDonneEnLitige() {
        commande(45, "120");
        Facture f = facture("120", "6000");
        service.verifier(5L);
        assertEquals(StatutFacture.EN_LITIGE, f.getStatut());
        verify(litiges).save(any(Litige.class));
    }

    @Test
    void factureCorrigeeConcordanteResoutLeLitige() {
        commande(50, "120");
        Facture f = facture("125", "6250");
        f.setStatut(StatutFacture.EN_LITIGE);
        Litige litige = new Litige(f, "prix");
        when(litiges.findFirstByFactureIdAndStatut(5L, StatutLitige.OUVERT))
                .thenReturn(Optional.of(litige));

        ConcordanceDto conc = service.corriger(5L, new CorrectionDto(new BigDecimal("6000"),
                List.of(new LigneFactureCreationDto(1L, 50, new BigDecimal("120")))));

        assertTrue(conc.ok());
        assertEquals(StatutFacture.VERIFIEE, f.getStatut());
        assertEquals(StatutLitige.RESOLU, litige.getStatut());
    }
    @Test
    void concordanceFonctionneSurUneFactureDejaValidee() {
        commande(50, "120");
        Facture f = facture("120", "6000");
        f.setStatut(StatutFacture.VALIDEE);

        ConcordanceDto conc = service.concordance(5L);

        assertTrue(conc.ok());
        verify(commandes, never()).getCommandeReceptionnee(any());
    }

    @Test
    void validerMarqueLaCommandeFactureeEtEnvoieEnCompta() {
        Facture f = facture("120", "6000");
        f.setStatut(StatutFacture.VERIFIEE);
        service.valider(5L);
        assertEquals(StatutFacture.VALIDEE, f.getStatut());
        verify(commandes).marquerFacturee(10L, "comptable");
        verify(compta).envoyer("FACTURE_VALIDEE", 5L, f.getMontant());
    }
}