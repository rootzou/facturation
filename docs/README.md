# SaaS Facturation Pro - Documentation

Application SaaS multi-tenant de gestion d'entreprise integree.

## Stack technique

| Composant        | Technologie                          |
| ---------------- | ------------------------------------ |
| Frontend         | React 18.2 + Vite 5 + Tailwind CSS  |
| Backend          | CodeIgniter 3 (PHP 8.1)             |
| Base de donnees  | MySQL 8.0                            |
| Authentification | JWT (via Auth_lib)                   |
| Conteneurs       | Docker + Docker Compose              |
| Graphiques       | Recharts 2.10                        |
| Icons            | Lucide React                         |

## Architecture

```
facturation/
├── application/          # Backend PHP (CodeIgniter 3)
│   ├── controllers/api/  # API REST endpoints
│   ├── models/           # Modeles de donnees
│   ├── libraries/        # Auth_lib (JWT)
│   └── helpers/          # Fonctions utilitaires
├── src/                  # Frontend React
│   ├── pages/            # Pages par module
│   ├── components/       # Composants reutilisables
│   ├── context/          # AuthContext (auth global)
│   ├── services/         # Axios API client
│   └── utils/            # Constantes
├── database/             # Schema SQL + seeds
└── docs/                 # Cette documentation
```

## Modules de la plateforme

| Module                | Description                      | Droit requis |
| --------------------- | -------------------------------- | ------------ |
| [Facturation](module-facturation.md) | Factures, produits, fournisseurs | `invoices`   |
| [CRM](module-crm.md)               | Clients, opportunites, pipeline  | `crm`        |
| [RH](module-rh.md)                 | Employes, presences, conges, paie | `hr`         |
| [General](module-general.md)       | Dashboard, agenda, auth, plans   | -            |

## Plans d'abonnement

| Plan        | Prix/mois | Modules                     |
| ----------- | --------- | --------------------------- |
| Gratuit     | 0 TND     | Facturation, Agenda         |
| Starter     | 49 TND    | Facturation, CRM            |
| Pro         | 99 TND    | Facturation, CRM, RH        |
| Enterprise  | 199 TND   | Facturation, CRM, RH        |

## Demarrage

### Avec Docker (recommande)

```bash
docker-compose up -d
```

- React (dev) : http://localhost:3000
- API PHP    : http://localhost:8080/api
- phpMyAdmin : http://localhost:8083

### Sans Docker

1. Installer MySQL et creer la base `saas_facturation`
2. Importer `database/schema.sql` + `database/06-seed-products.sql`
3. Configurer `.env` (voir `.env.example`)
4. Backend : `php -S localhost:8080` dans la racine
5. Frontend : `npm install && npm run dev`

## Variables d'environnement (.env)

```
CI_ENV=development
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASS=
DATABASE_NAME=saas_facturation
JWT_KEY=votre_cle_jwt_secrete_2024_saas
JWT_EXPIRY=86400
```

## API REST

Toutes les routes API sont prefixees par `/api/`. Authentification par token JWT dans le header `Authorization: Bearer <token>`.

### Routes principales

| Endpoint                | Methode | Description                 |
| ----------------------- | ------- | --------------------------- |
| `/api/auth/login`       | POST    | Connexion                   |
| `/api/auth/register`    | POST    | Inscription                 |
| `/api/dashboard`        | GET     | Statistiques tableau de bord|
| `/api/products`         | GET     | Liste produits (filtres)    |
| `/api/products/create`  | POST    | Creer un produit            |
| `/api/invoices`         | GET     | Liste factures              |
| `/api/clients`          | GET     | Liste clients               |
| `/api/employees`        | GET     | Liste employes              |
| `/api/deals`            | GET     | Pipeline opportunites       |
| `/api/agenda`           | GET     | Liste elements agenda       |

## Mode multi-tenant

Chaque donnee est liee a un `company_id`. L'isolation est garantie au niveau du backend via `$this->company_id` extrait du token JWT.

## Structure de la base de donnees

Tables principales : `companies`, `users`, `subscriptions`, `company_modules`, `products`, `product_categories`, `invoices`, `invoice_items`, `clients`, `deals`, `activities`, `employees`, `departments`, `attendance`, `leaves`, `payroll`, `suppliers`, `agenda_events`.
