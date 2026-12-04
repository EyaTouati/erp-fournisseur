package tn.erp.fournisseur.d.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "litige")
public class Litige {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "facture_id")
    private Facture facture;

    @Column(nullable = false, length = 255)
    private String motif;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatutLitige statut;

    @Column(name = "date_ouverture")
    private LocalDateTime dateOuverture;

    @Column(name = "date_resolution")
    private LocalDateTime dateResolution;

    protected Litige() { }

    public Litige(Facture facture, String motif) {
        this.facture = facture;
        this.motif = motif;
        this.statut = StatutLitige.OUVERT;
        this.dateOuverture = LocalDateTime.now();
    }

    public void resoudre() {
        this.statut = StatutLitige.RESOLU;
        this.dateResolution = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Facture getFacture() { return facture; }
    public String getMotif() { return motif; }
    public StatutLitige getStatut() { return statut; }
    public LocalDateTime getDateOuverture() { return dateOuverture; }
    public LocalDateTime getDateResolution() { return dateResolution; }
}