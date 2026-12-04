package tn.erp.fournisseur.commun.integration;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EcritureComptableRepository extends JpaRepository<EcritureComptable, Long> {

    List<EcritureComptable> findAllByOrderByIdDesc();
}
