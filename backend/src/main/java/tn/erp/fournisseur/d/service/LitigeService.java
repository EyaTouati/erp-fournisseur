package tn.erp.fournisseur.d.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.erp.fournisseur.d.dto.LitigeDto;
import tn.erp.fournisseur.d.entity.StatutLitige;
import tn.erp.fournisseur.d.repository.LitigeRepository;

@Service
public class LitigeService {

    private final LitigeRepository litiges;

    public LitigeService(LitigeRepository litiges) {
        this.litiges = litiges;
    }

    @Transactional(readOnly = true)
    public List<LitigeDto> lister(StatutLitige statut) {
        return (statut == null ? litiges.findAll() : litiges.findByStatut(statut))
                .stream().map(LitigeDto::de).toList();
    }
}