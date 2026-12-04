package tn.erp.fournisseur.d.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.erp.fournisseur.d.entity.Litige;
import tn.erp.fournisseur.d.entity.StatutLitige;

public interface LitigeRepository extends JpaRepository<Litige, Long> {
    List<Litige> findByStatut(StatutLitige statut);
    Optional<Litige> findFirstByFactureIdAndStatut(Long factureId, StatutLitige statut);
}