package tn.erp.fournisseur.d.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.erp.fournisseur.d.entity.Facture;
import tn.erp.fournisseur.d.entity.StatutFacture;

public interface FactureRepository extends JpaRepository<Facture, Long> {
    boolean existsByFournisseurIdAndNumero(Long fournisseurId, String numero);   // RG-D3
    List<Facture> findByStatut(StatutFacture statut);
}