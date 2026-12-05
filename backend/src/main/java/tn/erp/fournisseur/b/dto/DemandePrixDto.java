package tn.erp.fournisseur.b.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record DemandePrixDto(Long id, String numero, Long demandeAchatId, String demandeAchatNumero,
                             Long produitId, String produitLibelle, Integer quantite,
                             LocalDate dateLimite, String statut, LocalDateTime dateEnvoi,
                             List<FournisseurConsulteDto> fournisseurs, long nombreOffres) { }
