package tn.erp.fournisseur.commun.integration;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.erp.fournisseur.commun.erreurs.IntrouvableException;
import tn.erp.fournisseur.commun.erreurs.RegleGestionException;

import java.util.List;

/**
 * Simulation du module Stock (dossier de référence, section 11).
 * entreeStock est appelée par C après une réception conforme ; produitsEnAlerte sert à B.
 */
@Service
public class StockService {

    /** Origine d'un mouvement : entrée après une réception (C) ou sortie simulée d'un autre module. */
    public static final String RECEPTION = "RECEPTION";
    public static final String SORTIE_SIMULEE = "SORTIE_SIMULEE";

    private final ProduitRepository produits;
    private final MouvementStockRepository mouvements;

    public StockService(ProduitRepository produits, MouvementStockRepository mouvements) {
        this.produits = produits;
        this.mouvements = mouvements;
    }

    /** Ajoute la quantité au stock du produit et trace le mouvement (source RECEPTION). */
    @Transactional
    public void entreeStock(Long produitId, int quantite, Long receptionId) {
        if (quantite <= 0) {
            throw new RegleGestionException("STOCK", "La quantité entrée en stock doit être positive");
        }
        Produit produit = produits.findById(produitId)
                .orElseThrow(() -> new IntrouvableException("Produit " + produitId + " introuvable"));
        produit.ajouterAuStock(quantite);
        mouvements.save(new MouvementStock(produit, quantite, RECEPTION, receptionId));
    }

    /**
     * Sortie de stock venant d'un autre module de l'ERP (Ventes, Production) - simulée.
     * C'est ce qui fait baisser le stock et déclenche l'alerte « stock bas », point de départ du processus B.
     */
    @Transactional
    public Produit sortieStock(Long produitId, int quantite) {
        if (quantite <= 0) {
            throw new RegleGestionException("STOCK", "La quantité sortie doit être positive");
        }
        Produit produit = produits.findById(produitId)
                .orElseThrow(() -> new IntrouvableException("Produit " + produitId + " introuvable"));
        if (quantite > produit.getStockActuel()) {
            throw new RegleGestionException("STOCK",
                    "Stock insuffisant : " + produit.getStockActuel() + " " + produit.getUnite() + " disponible(s)");
        }
        produit.retirerDuStock(quantite);
        mouvements.save(new MouvementStock(produit, quantite, SORTIE_SIMULEE, null));
        return produit;
    }

    /** Journal de tous les mouvements échangés avec le module Stock, du plus récent au plus ancien. */
    @Transactional(readOnly = true)
    public List<MouvementStock> journal() {
        return mouvements.findAllByOrderByIdDesc();
    }

    /** Produits dont le stock est sous le seuil de réapprovisionnement. */
    @Transactional(readOnly = true)
    public List<Produit> produitsEnAlerte() {
        return produits.produitsEnAlerte();
    }

    @Transactional(readOnly = true)
    public List<Produit> tousLesProduits() {
        return produits.findAllByOrderByLibelleAsc();
    }

    @Transactional(readOnly = true)
    public Produit produit(Long produitId) {
        return produits.findById(produitId)
                .orElseThrow(() -> new IntrouvableException("Produit " + produitId + " introuvable"));
    }
}