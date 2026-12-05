package tn.erp.fournisseur.b.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.erp.fournisseur.b.entity.DemandePrix;
import tn.erp.fournisseur.b.entity.StatutDemandePrix;

public interface DemandePrixRepository extends JpaRepository<DemandePrix, Long> {
    List<DemandePrix> findAllByOrderByIdDesc();
    List<DemandePrix> findByStatutOrderByIdDesc(StatutDemandePrix statut);
}
