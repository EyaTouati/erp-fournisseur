package tn.erp.fournisseur.b.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record OffreDto(Long id, Long demandePrixId, String demandePrixNumero, Long fournisseurId,
                       String fournisseurNom, Long produitId, String produitLibelle,
                       BigDecimal prixUnitaire, Integer quantite, BigDecimal montantTotal,
                       Integer delaiJours, String conditions, LocalDate dateValidite, String statut,
                       String justification, LocalDateTime dateReception,
                       boolean moinsChere, boolean expiree) { }
