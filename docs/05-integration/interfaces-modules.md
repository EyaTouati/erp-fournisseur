# Interfaces du Module Fournisseur avec les autres modules de l'ERP

Le Module Fournisseur (cycle d'achat) ne vit pas seul : il **reçoit** des informations du module **Stock** et
**envoie** des informations aux modules **Stock** et **Comptabilité**. Ces deux modules ne font pas partie de notre
projet : ils sont **simulés** par des tables et des services du package `commun/integration`, ce qui permet de
montrer chaque échange de bout en bout. Ces flux correspondent aux pools « Module Stock » et
« Module Comptabilité » du diagramme BPMN de niveau 4.

## Tableau des échanges

| # | Sens | Module | Donnée échangée | Déclencheur | Sous-processus | Implémentation |
|---|------|--------|-----------------|-------------|----------------|----------------|
| 1 | Reçu | Stock | Liste des produits (référence, libellé, unité) | consultation | A, B, C, D | table `produit`, `GET /api/produits` |
| 2 | Reçu | Stock | Niveau de stock et seuil de réapprovisionnement | consultation | B | `produit.stock_actuel`, `produit.seuil_reappro` |
| 3 | Reçu | Stock | Alerte « stock bas » (stock ≤ seuil) → besoin d'achat | sortie de stock | B (début) | `StockService.produitsEnAlerte()`, `GET /api/produits/alertes` |
| 4 | Reçu | Stock (Ventes / Production) | Sortie de stock qui consomme un produit | vente / fabrication (simulée) | — | `POST /api/integration/stock/sortie`, `mouvement_stock` (source `SORTIE_SIMULEE`) |
| 5 | Envoyé | Stock | Entrée en stock des quantités reçues conformes | réception validée | C | `StockService.entreeStock()`, `mouvement_stock` (source `RECEPTION`) |
| 6 | Envoyé | Comptabilité | Facture fournisseur validée (montant) | facture VALIDEE | D | `ComptaService.envoyer("FACTURE_VALIDEE", …)`, `ecriture_comptable` |
| 7 | Envoyé | Comptabilité | Paiement fournisseur (montant, référence) | paiement enregistré | D | `ComptaService.envoyer("PAIEMENT", …)`, `ecriture_comptable` |
| 8 | Reçu | Comptabilité | Accusé de réception : numéro d'écriture `ECR-00001` | à chaque envoi | D | valeur renvoyée par `ComptaService.envoyer()` |

## Le cycle complet vu par les modules

1. Le module Ventes ou Production consomme des produits : le **stock baisse** (échange 4).
2. Le stock passe sous le seuil : le module Stock **signale le besoin** (échange 3) → le magasinier crée une demande d'achat (B).
3. Consultation (B), commande et validation (C).
4. Livraison réceptionnée et conforme : le Module Fournisseur **envoie l'entrée en stock** (échange 5) → le stock remonte, l'alerte disparaît.
5. Facture validée puis payée (D) : le Module Fournisseur **envoie les écritures** à la Comptabilité (échanges 6 et 7) et reçoit leur **accusé** (échange 8).

## Où le voir dans l'application

Page **« Échanges ERP »** (`/integration`, comptes directeur, magasinier, comptable) :
schéma des flux, indicateurs, niveaux de stock avec le bouton **« Simuler une sortie »**, journal des mouvements
de stock (reçus / envoyés) et journal des écritures comptables avec leur accusé.

## Pourquoi une simulation

Dans un ERP réel, ces échanges passeraient par les API des modules Stock et Comptabilité. Notre module les appelle
uniquement à travers `StockService` et `ComptaService` : pour brancher un vrai module, il suffirait de remplacer
le contenu de ces deux classes, sans toucher aux sous-processus A, B, C et D.
