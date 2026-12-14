# ERP — Module Fournisseur

Projet de semestre, matière ERP. Le module Fournisseur gère tout le cycle d'achat de l'entreprise : du besoin d'achat jusqu'au fournisseur payé.

**Équipe :** Maram Chaouch · Eya Touati · Shahd Kdaiem · Eya Ferah

| Sous-processus | Rôle |
|---|---|
| A · Fournisseurs et catalogue | Créer, évaluer ou désactiver un fournisseur |
| B · Consultation | Du stock bas à l'offre retenue |
| C · Commande et réception | De l'offre retenue à la réception validée |
| D · Facturation et paiement | De la réception au fournisseur payé |

**Technologies :** Java 17 · Spring Boot 4 (API REST) · Spring Data JPA · PostgreSQL · Flyway · Spring Security (session) · springdoc (Swagger) · JUnit 5 · React 19 · Vite · React Router · axios · React-Bootstrap

## Documents

| Document | Lien |
|---|---|
| Conception BPMN | [PDF des diagrammes](docs/01-conception/diagrammes-bpmn.pdf) · [Source draw.io](docs/01-conception/moduleFournisseur.drawio) |
| Présentation | [PDF](docs/02-presentation/Presentation.pdf) |
| Choix des technologies | [PDF](docs/04-technologies/choix-des-technologies.pdf) |
| Échanges avec les autres modules | [interfaces-modules.md](docs/05-integration/interfaces-modules.md) |

## Organisation du dépôt

```
docs/
├── 01-conception/      diagrammes BPMN (.drawio, PDF, captures)
├── 02-presentation/    présentation (PDF et slides)
├── 04-technologies/    choix des technologies
└── 05-integration/     échanges avec les modules Stock et Comptabilité
backend/                Spring Boot (IntelliJ)
├── src/main/java/tn/erp/fournisseur/
│   ├── a/ b/ c/ d/     un package par sous-processus (entity, repository, service, controller, dto)
│   └── commun/         securite, workflow, erreurs, integration (Stock, Comptabilité simulés)
├── src/main/resources/db/migration/   scripts Flyway V1 à V5 et V900 (données de démo)
├── src/test/java/      tests JUnit des règles de gestion
└── http/               scénarios de test manuel (test-a.http … test-d.http)
frontend/               React + Vite (VS Code)
└── src/                api/ · components/ · pages/a b c d · pages/integration
```

## Fonctionnement

### Acteurs et rôles

| Rôle | Compte de test | Ce qu'il fait |
|---|---|---|
| MAGASINIER | `magasinier` | Crée les demandes d'achat, réceptionne la marchandise, déclare les réclamations |
| ACHATS | `achats`, `achats2` | Gère fournisseurs et catalogue, consulte, compare les offres, crée et envoie les commandes |
| DIRECTEUR | `directeur` | Valide ou refuse les commandes au-dessus du seuil ; consulte les fournisseurs |
| COMPTABLE | `comptable` | Enregistre et contrôle les factures, gère les litiges, paie |

Mot de passe de tous les comptes : `1234`.

### Fonctionnalités par sous-processus

- **A — Fournisseurs :** liste et recherche, fiche, contrôle des doublons (identifiant fiscal unique), catalogue avec historique des prix, évaluation (notes 1 à 5), désactivation avec motif (refusée s'il reste des commandes non clôturées).
- **B — Consultation :** demande d'achat (alerte de stock bas), acceptation ou refus motivé, demande de prix à au moins 2 fournisseurs actifs, saisie des offres, comparateur, une seule offre retenue (justification si ce n'est pas la moins chère, offre expirée refusée).
- **C — Commande et réception :** bon de commande créé depuis l'offre retenue, validation automatique sous le seuil ou par le directeur au-dessus (jamais par le créateur), réception partielle ou complète, contrôle qualité et réclamation, mise à jour du stock.
- **D — Facturation :** saisie de facture (numéro unique par fournisseur), concordance à trois (commande, réception, facture), litige et facture corrigée, validation, paiements partiels, clôture de la commande, tableau de bord.
- **Échanges ERP (`/integration`) :** simulation des modules Stock et Comptabilité (voir `docs/05-integration`).

### Architecture

```
Page React  →  Contrôleur REST (@PreAuthorize)  →  Service (règles de gestion)  →  Repository JPA  →  PostgreSQL
```

- Le frontend appelle uniquement l'API `/api/<lettre>/…` (proxy Vite vers le port 8080).
- Les règles de gestion (RG-A1 à RG-D4) vivent dans la couche service.
- Tout changement de statut passe par `WorkflowService.changerStatut(...)` : il vérifie la transition autorisée (table `transition_statut`), le rôle, puis l'historise (`historique_statut`).
- Les erreurs métier renvoient `400 {code, message}` (ex. `RG-C3`), les transitions interdites `409`.
- La base est créée uniquement par Flyway (`ddl-auto=validate`).

## Installation et lancement

### 1. Outils à installer (une seule fois)
| Outil | Version | Vérification |
|---|---|---|
| Git | dernière | `git --version` |
| JDK (Temurin) | 17 | `java -version` |
| Node.js | 20 LTS | `node -v` |
| IntelliJ IDEA Community | dernière | backend |
| VS Code | dernière | frontend |
| PostgreSQL + pgAdmin | 16 ou plus | mot de passe `postgres` |

Maven n'est pas à installer : le wrapper `mvnw` est dans le dépôt.

### 2. Base de données
Dans pgAdmin : clic droit sur *Databases* → *Create* → *Database*, nom `erp_fournisseur`.
La base reste vide : Flyway crée les tables et insère les données de démonstration au démarrage du backend.
Variables facultatives : `DB_PASSWORD` (défaut `postgres`), `DB_PORT` (défaut `5432`).

### 3. Récupérer le projet
```
git clone https://github.com/EyaTouati/erp-fournisseur.git
cd erp-fournisseur
```

### 4. Lancer le backend (terminal 1)
```
cd backend
mvnw.cmd spring-boot:run
```
Ou ouvrir `backend/` dans IntelliJ et lancer `FournisseurApplication`.
API : http://localhost:8080 · Swagger : http://localhost:8080/swagger-ui.html

### 5. Lancer le frontend (terminal 2)
```
cd frontend
npm install
npm run dev
```
Écrans : http://localhost:5173

### 6. Tests
```
cd backend
mvnw.cmd test
```
Chaque règle de gestion a au moins un test JUnit (services testés avec Mockito).

## Scénario de démonstration

Données fournies par `V900__donnees_demo.sql` : produits RAM-16G (stock 5, seuil 10) et SSD-512 ; fournisseurs Kingston, HP (actifs) et Fournisseur X (inactif) ; seuil de validation 5 000 DT.

1. **A** — `achats` crée « Dell » ; un doublon est refusé ; il renseigne le catalogue.
2. **B** — `magasinier` voit l'alerte RAM et crée une demande de 50 ; `achats` l'accepte, consulte Kingston et HP (Fournisseur X n'apparaît pas), saisit les offres, retient Kingston.
3. **C** — `achats` crée le bon de commande (6 000 DT, supérieur au seuil) ; `achats2` ne peut pas le valider ; `directeur` le valide ; `achats` l'envoie ; `magasinier` réceptionne 45 puis 5 : le stock passe de 5 à 55.
4. **D** — `comptable` saisit une facture à 125 DT l'unité : litige ; facture corrigée à 6 000 DT : concordance, validation, paiement en deux fois : commande clôturée.
5. **A** — `achats` évalue Kingston ; les écritures apparaissent dans la page « Échanges ERP ».

## Organisation de l'équipe (Git)

- `main` est toujours fonctionnelle : on n'y pousse pas directement.
- Une branche courte par tâche (`a/…`, `b/…`, `c/…`, `d/…`, `fix/…`, `docs/…`), fusionnée par Pull Request relue par un autre membre.
- Messages de commit : « Lettre : ce qui a été fait ».
- Scripts Flyway : un script poussé n'est jamais modifié ; une correction passe par un nouveau script.

## Limites connues

- Les modules Stock, Comptabilité et RH sont simulés (tables `produit`, `mouvement_stock`, `ecriture_comptable`, comptes en mémoire).
- Les comptes utilisateurs sont fixes (pas de gestion des utilisateurs).
