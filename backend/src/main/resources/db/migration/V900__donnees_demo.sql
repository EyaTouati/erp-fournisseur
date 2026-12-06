-- Données de démonstration (section 13 du dossier de référence).
-- Peut être exécuté sans risque : les lignes déjà présentes sont ignorées.

INSERT INTO produit (reference, libelle, unite, stock_actuel, seuil_reappro) VALUES
    ('RAM-16G', 'Barrette RAM 16 Go', 'unité', 5, 10),
    ('SSD-512', 'Disque SSD 512 Go',  'unité', 20, 5)
ON CONFLICT DO NOTHING;

INSERT INTO fournisseur (code, nom, identifiant_fiscal, adresse, telephone, email,
                         conditions_paiement, statut, motif_desactivation) VALUES
    ('FRN-0001', 'Kingston',      '1000001A', 'Tunis', '71000001', 'contact@kingston.tn',
     '30 jours fin de mois', 'ACTIF', NULL),
    ('FRN-0002', 'HP',            '1000002B', 'Tunis', '71000002', 'contact@hp.tn',
     '30 jours', 'ACTIF', NULL),
    ('FRN-0003', 'Fournisseur X', '1000003C', 'Sfax',  '74000003', 'contact@fournisseur-x.tn',
     'à la livraison', 'INACTIF', 'Retards répétés (donnée de démo pour RG-A2)')
ON CONFLICT DO NOTHING;

INSERT INTO catalogue (fournisseur_id, produit_id, prix_unitaire, delai_jours)
SELECT f.id, p.id, v.prix, v.delai
FROM (VALUES ('FRN-0001', 'RAM-16G', 120.000, 5),
             ('FRN-0002', 'RAM-16G', 130.000, 3)) AS v(code, ref, prix, delai)
JOIN fournisseur f ON f.code = v.code
JOIN produit p ON p.reference = v.ref
ON CONFLICT DO NOTHING;
