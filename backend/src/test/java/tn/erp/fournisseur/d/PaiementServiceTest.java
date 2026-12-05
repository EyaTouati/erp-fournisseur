package tn.erp.fournisseur.d;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;
import tn.erp.fournisseur.c.service.CommandeService;
import tn.erp.fournisseur.commun.erreurs.RegleGestionException;
import tn.erp.fournisseur.commun.integration.ComptaService;
import tn.erp.fournisseur.commun.securite.UtilisateurCourant;
import tn.erp.fournisseur.commun.workflow.WorkflowService;
import tn.erp.fournisseur.d.dto.PaiementCreationDto;
import tn.erp.fournisseur.d.entity.*;
import tn.erp.fournisseur.d.repository.*;
import tn.erp.fournisseur.d.service.PaiementService;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PaiementServiceTest {

    @Mock PaiementRepository paiements;
    @Mock FactureRepository factures;
    @Mock CommandeService commandes;
    @Mock ComptaService compta;
    @Mock WorkflowService workflow;
    @Mock UtilisateurCourant utilisateur;
    @InjectMocks PaiementService service;

    private Facture facture(StatutFacture statut, String dejaPaye) {
        Facture f = new Facture(1L, 10L, "F-1", LocalDate.now(), new BigDecimal("6000"));
        f.setStatut(statut);
        ReflectionTestUtils.setField(f, "id", 5L);
        when(factures.findById(5L)).thenReturn(Optional.of(f));
        when(paiements.totalPaye(5L)).thenReturn(new BigDecimal(dejaPaye));
        when(paiements.save(any(Paiement.class))).thenAnswer(i -> i.getArgument(0));
        when(utilisateur.nom()).thenReturn("comptable");
        when(utilisateur.role()).thenReturn("COMPTABLE");
        return f;
    }

    private PaiementCreationDto paiement(String montant) {
        return new PaiementCreationDto(new BigDecimal(montant), LocalDate.now(),
                ModePaiement.VIREMENT, "VIR-1");
    }

    @Test
    void paiementDUneFactureNonValideeEstRefuse() {                     // RG-D1
        facture(StatutFacture.VERIFIEE, "0");
        RegleGestionException e = assertThrows(RegleGestionException.class,
                () -> service.payer(5L, paiement("3000")));
        assertEquals("RG-D1", e.getCode());
        verify(paiements, never()).save(any());
    }

    @Test
    void paiementQuiDepasseLeMontantEstRefuse() {                       // RG-D2
        facture(StatutFacture.VALIDEE, "3000");
        RegleGestionException e = assertThrows(RegleGestionException.class,
                () -> service.payer(5L, paiement("3500")));
        assertEquals("RG-D2", e.getCode());
        verify(paiements, never()).save(any());
    }

    @Test
    void paiementPartielLaisseLaFactureValidee() {
        Facture f = facture(StatutFacture.VALIDEE, "0");
        service.payer(5L, paiement("3000"));
        assertEquals(StatutFacture.VALIDEE, f.getStatut());
        verify(compta).envoyer(eq("PAIEMENT"), any(), eq(new BigDecimal("3000")));
        verify(commandes, never()).marquerPayee(any(), any());
    }

    @Test
    void dernierPaiementPayeLaFactureEtClotureLaCommande() {
        Facture f = facture(StatutFacture.VALIDEE, "3000");
        service.payer(5L, paiement("3000"));
        assertEquals(StatutFacture.PAYEE, f.getStatut());
        verify(workflow).changerStatut("FACTURE", 5L, "VALIDEE", "PAYEE", "comptable", "COMPTABLE");
        verify(commandes).marquerPayee(10L, "comptable");
    }
}