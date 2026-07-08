# Module Facturation

Gestion des factures, du catalogue produits/services et des fournisseurs.

**Droit requis** : `invoices`

## Pages

- `/invoices` — Liste des factures
- `/invoices/new` — Creer une facture
- `/invoices/:id` — Detail d'une facture
- `/invoices/:id/edit` — Modifier une facture
- `/products` — Catalogue produits/services
- `/suppliers` — Liste des fournisseurs
- `/suppliers/new` — Creer un fournisseur
- `/suppliers/:id/edit` — Modifier un fournisseur

---

## 1. Produits & Services (`/products`)

### Champs du produit

| Champ            | Type         | Description                            |
| ---------------- | ------------ | -------------------------------------- |
| `name`           | VARCHAR(200) | Nom du produit (requis)                |
| `reference`      | VARCHAR(100) | Reference unique du produit            |
| `description`    | TEXT          | Description detaillee                  |
| `type`           | ENUM         | `product` ou `service`                 |
| `unit_price`     | DECIMAL(10,2)| Prix unitaire hors taxes (TND)        |
| `tax_rate`       | DECIMAL(5,2) | Taux de TVA en pourcentage (defaut 19%)|
| `unit`           | VARCHAR(50)  | Unite de mesure (piece, kg, heure...)  |
| `stock_quantity` | DECIMAL(10,2)| Quantite en stock (null = non applicable)|
| `active`         | TINYINT(1)   | Produit actif ou non (defaut 1)        |
| `category_id`    | INT          | FK vers `product_categories` (optionnel)|

### Affichage

L'interface est organisee en 4 sections distinctes :

**Tableau principal** : Reference, Nom, Type, Prix, TVA, Stock, Actions

**Ligne de detail** (au clic) :
- **Identite** : Reference, Type, Unite, Statut (actif/inactif)
- **Prix & TVA** : Prix HT, TVA, Prix TTC (calcule automatiquement)
- **Stock** : Quantite, Statut (En stock / Stock faible / Rupture)
- **Description** : Texte libre

### Filtres avances

- Recherche textuelle (nom, reference, description)
- Filtre par type (Produit / Service)
- Filtre par statut stock (En stock / Stock faible / Rupture)
- Filtre par fourchette de prix (min / max)
- Tri (date, nom, reference, prix, stock)
- Pagination (10 / 20 / 50 par page)

### Statuts de stock

| Condition          | Label       | Couleur |
| ------------------ | ----------- | ------- |
| `stock_quantity > 10` | En stock    | Vert    |
| `0 < stock_quantity <= 10` | Stock faible | Jaune  |
| `stock_quantity <= 0` ou NULL | Rupture | Rouge   |

### API

| Endpoint                      | Methode | Description             |
| ----------------------------- | ------- | ----------------------- |
| `/api/products`               | GET     | Liste avec filtres      |
| `/api/products/create`        | POST    | Creer                   |
| `/api/products/:id`           | GET     | Detail                  |
| `/api/products/:id/edit`      | POST    | Modifier                |
| `/api/products/:id/delete`    | DELETE  | Supprimer               |

### Parametres de query (GET /api/products)

`search`, `type`, `stock_status`, `min_price`, `max_price`, `category_id`, `limit`, `offset`, `sort`, `dir`

---

## 2. Factures (`/invoices`)

### Champs d'une facture

| Champ            | Description                              |
| ---------------- | ---------------------------------------- |
| `number`         | Numero auto-genere de la facture         |
| `type`           | `sale` (vente) ou `purchase` (achat)    |
| `status`         | `draft`, `sent`, `paid`, `overdue`       |
| `client_id`      | FK vers `clients` (pour ventes)          |
| `supplier_id`    | FK vers `suppliers` (pour achats)        |
| `issue_date`     | Date d'emission                          |
| `due_date`       | Date d'echeance                          |
| `subtotal`       | Sous-total HT                            |
| `tax_amount`     | Montant TVA                              |
| `total`          | Total TTC                                |

### Statuts de facture

| Statut   | Label      | Couleur |
| -------- | ---------- | ------- |
| `draft`  | Brouillon  | Gris    |
| `sent`   | Envoyee    | Bleu    |
| `paid`   | Payee      | Vert    |
| `overdue`| En retard  | Rouge   |

### Types de facture

| Type      | Label    | Couleur |
| --------- | -------- | ------- |
| `sale`    | Vente    | Vert    |
| `purchase`| Achat    | Orange  |

### API

| Endpoint                      | Methode | Description             |
| ----------------------------- | ------- | ----------------------- |
| `/api/invoices`               | GET     | Liste avec filtres      |
| `/api/invoices/create`        | POST    | Creer                   |
| `/api/invoices/:id`           | GET     | Detail                  |
| `/api/invoices/:id/edit`      | POST    | Modifier                |
| `/api/invoices/:id/delete`    | DELETE  | Supprimer               |

---

## 3. Fournisseurs (`/suppliers`)

### Champs d'un fournisseur

| Champ       | Description                    |
| ----------- | ------------------------------ |
| `name`      | Nom du fournisseur (requis)    |
| `email`     | Email de contact               |
| `phone`     | Telephone principal            |
| `mobile`    | Telephone mobile               |
| `address`   | Adresse postale                |
| `city`      | Ville                          |
| `tax_id`    | Matricule fiscal               |
| `notes`     | Notes internes                 |

### API

| Endpoint                       | Methode | Description         |
| ------------------------------ | ------- | ------------------- |
| `/api/suppliers`               | GET     | Liste avec recherche|
| `/api/suppliers/create`        | POST    | Creer               |
| `/api/suppliers/:id`           | GET     | Detail              |
| `/api/suppliers/:id/edit`      | POST    | Modifier            |
| `/api/suppliers/:id/delete`    | POST    | Supprimer           |

---

## Fichiers lies

| Fichier                              | Role                              |
| ------------------------------------ | --------------------------------- |
| `src/pages/invoices/ProductsList.jsx` | Page catalogue produits           |
| `src/pages/invoices/InvoicesList.jsx` | Page liste factures               |
| `src/pages/invoices/InvoiceForm.jsx`  | Formulaire facture                |
| `src/pages/invoices/InvoiceDetail.jsx`| Detail facture                    |
| `src/pages/purchases/SuppliersList.jsx` | Page fournisseurs              |
| `src/pages/purchases/SupplierForm.jsx` | Formulaire fournisseur          |
| `application/controllers/api/Products.php` | API produits               |
| `application/controllers/api/Invoices.php` | API factures               |
| `application/controllers/api/Suppliers.php`| API fournisseurs            |
| `application/models/Product_model.php` | Model produit                   |
| `application/models/Invoice_model.php` | Model facture                   |
| `application/models/Supplier_model.php`| Model fournisseur              |
| `database/schema.sql`                | Schema tables (lines 97-191)     |
| `database/06-seed-products.sql`      | Donnees test produits             |
