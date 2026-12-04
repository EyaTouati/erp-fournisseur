package tn.erp.fournisseur.d.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "paiement")
public class Paiement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "facture_id")
    private Facture facture;

    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal montant;

    @Column(name = "date_paiement", nullable = false)
    private LocalDate datePaiement;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ModePaiement mode;

    @Column(length = 50)
    private String reference;

    @Column(name = "paye_par", nullable = false, length = 50)
    private String payePar;

    protected Paiement() { }

    public Paiement(Facture facture, BigDecimal montant, LocalDate datePaiement,
                    ModePaiement mode, String reference, String payePar) {
        this.facture = facture;
        this.montant = montant;
        this.datePaiement = datePaiement;
        this.mode = mode;
        this.reference = reference;
        this.payePar = payePar;
    }

    public Long getId() { return id; }
    public Facture getFacture() { return facture; }
    public BigDecimal getMontant() { return montant; }
    public LocalDate getDatePaiement() { return datePaiement; }
    public ModePaiement getMode() { return mode; }
    public String getReference() { return reference; }
    public String getPayePar() { return payePar; }
}