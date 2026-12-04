package tn.erp.fournisseur.commun.integration;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tn.erp.fournisseur.commun.erreurs.RegleGestionException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/** Simulation des sorties de stock venant des autres modules (Ventes / Production). */
@ExtendWith(MockitoExtension.class)
class SortieStockTest {

    @Mock
    ProduitRepository produits;

    @Mock
    MouvementStockRepository mouvements;

    @InjectMocks
    StockService service;

    @Test
    void uneSortieDiminueLeStockEtTraceLeMouvement() {
        Produit ssd = new Produit("SSD-512", "Disque SSD 512 Go", 20, 5);
        when(produits.findById(2L)).thenReturn(Optional.of(ssd));

        service.sortieStock(2L, 8);

        assertEquals(12, ssd.getStockActuel());
        ArgumentCaptor<MouvementStock> captor = ArgumentCaptor.forClass(MouvementStock.class);
        verify(mouvements).save(captor.capture());
        assertEquals(8, captor.getValue().getQuantite());
        assertEquals(StockService.SORTIE_SIMULEE, captor.getValue().getSource());
    }

    @Test
    void uneSortieQuiPasseSousLeSeuilMetLeProduitEnAlerte() {
        Produit ssd = new Produit("SSD-512", "Disque SSD 512 Go", 20, 5);
        when(produits.findById(2L)).thenReturn(Optional.of(ssd));

        Produit apres = service.sortieStock(2L, 16);

        assertEquals(4, apres.getStockActuel());
        assertTrue(apres.estEnAlerte());
    }

    @Test
    void uneSortieSuperieureAuStockEstRefusee() {
        Produit ram = new Produit("RAM-16G", "Barrette RAM 16 Go", 5, 10);
        when(produits.findById(1L)).thenReturn(Optional.of(ram));

        assertThrows(RegleGestionException.class, () -> service.sortieStock(1L, 6));
        assertEquals(5, ram.getStockActuel());
        verifyNoInteractions(mouvements);
    }

    @Test
    void uneQuantiteNulleEstRefusee() {
        assertThrows(RegleGestionException.class, () -> service.sortieStock(1L, 0));
        verifyNoInteractions(produits, mouvements);
    }
}
