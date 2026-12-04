package tn.erp.fournisseur.d.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "facture")
public class Facture {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fournisseur_id", nullable = false)
    private Long fournisseurId;

    @Column(name = "commande_id", nullable = false)
    private Long commandeId;

    @Column(nullable = false, length = 50)
    private String numero;

    @Column(name = "date_facture", nullable = false)
    private LocalDate dateFacture;

    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal montant;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatutFacture statut;

    @Column(name = "date_enregistrement")
    private LocalDateTime dateEnregistrement;

    @OneToMany(mappedBy = "facture", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LigneFacture> lignes = new ArrayList<>();

    protected Facture() { }

    public Facture(Long fournisseurId, Long commandeId, String numero,
                   LocalDate dateFacture, BigDecimal montant) {
        this.fournisseurId = fournisseurId;
        this.commandeId = commandeId;
        this.numero = numero;
        this.dateFacture = dateFacture;
        this.montant = montant;
        this.statut = StatutFacture.RECUE;
        this.dateEnregistrement = LocalDateTime.now();
    }

    public void ajouterLigne(LigneFacture l) { l.setFacture(this); lignes.add(l); }
    public void viderLignes() { lignes.clear(); }

    public Long getId() { return id; }
    public Long getFournisseurId() { return fournisseurId; }
    public Long getCommandeId() { return commandeId; }
    public String getNumero() { return numero; }
    public LocalDate getDateFacture() { return dateFacture; }
    public BigDecimal getMontant() { return montant; }
    public void setMontant(BigDecimal montant) { this.montant = montant; }
    public StatutFacture getStatut() { return statut; }
    public void setStatut(StatutFacture statut) { this.statut = statut; }
    public LocalDateTime getDateEnregistrement() { return dateEnregistrement; }
    public List<LigneFacture> getLignes() { return lignes; }
}