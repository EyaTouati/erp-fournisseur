package tn.erp.fournisseur.commun.integration;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MouvementStockRepository extends JpaRepository<MouvementStock, Long> {

    List<MouvementStock> findAllByOrderByIdDesc();
}
