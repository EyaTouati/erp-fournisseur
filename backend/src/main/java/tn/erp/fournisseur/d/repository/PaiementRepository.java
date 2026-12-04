package tn.erp.fournisseur.d.repository;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.erp.fournisseur.d.entity.Paiement;

public interface PaiementRepository extends JpaRepository<Paiement, Long> {
    List<Paiement> findByFactureId(Long factureId);

    @Query("select coalesce(sum(p.montant), 0) from Paiement p where p.facture.id = :factureId")
    BigDecimal totalPaye(@Param("factureId") Long factureId);                    // RG-D2

    @Query("select coalesce(sum(p.montant), 0) from Paiement p")
    BigDecimal totalGeneral();
}