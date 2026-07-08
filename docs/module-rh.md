# Module Ressources Humaines (RH)

Gestion des employes, presences, conges et paie.

**Droit requis** : `hr`

## Pages

- `/employees` — Liste des employes
- `/employees/new` — Creer un employe
- `/employees/:id/edit` — Modifier un employe
- `/departments` — Liste des departements
- `/attendance` — Pointage quotidien
- `/leaves` — Demandes de conges
- `/payroll` — Fiches de paie

---

## 1. Employes (`/employees`)

### Champs d'un employe

| Champ            | Type         | Description                          |
| ---------------- | ------------ | ------------------------------------ |
| `employee_code`  | VARCHAR(20)  | Code employe unique                  |
| `firstname`      | VARCHAR(100) | Prenom                               |
| `lastname`       | VARCHAR(100) | Nom de famille                       |
| `email`          | VARCHAR(100) | Email professionnel                  |
| `phone`          | VARCHAR(50)  | Telephone                            |
| `position`       | VARCHAR(100) | Poste / titre                        |
| `department_id`  | INT          | FK vers `departments`                |
| `salary`         | DECIMAL(10,2)| Salaire de base mensuel (TND)        |
| `hire_date`      | DATE         | Date d'embauche                      |
| `active`         | TINYINT(1)   | Employe actif (defaut 1)             |

### Affichage (tableau)

| Colonne       | Description                        |
| ------------- | ---------------------------------- |
| Code          | Code employe (fonte monospace)     |
| Nom & Prenom  | Nom complet (gras)                 |
| Poste         | Intitule du poste                  |
| Email         | Email pro                          |
| Telephone     | Numero de telephone                |
| Salaire       | Montant en TND (aligne a droite)  |
| Statut        | Badge Actif (vert) / Inactif (rouge)|
| Actions       | Modifier, Supprimer                |

### API

| Endpoint                        | Methode | Description         |
| ------------------------------- | ------- | ------------------- |
| `/api/employees`                | GET     | Liste avec filtres  |
| `/api/employees/create`         | POST    | Creer               |
| `/api/employees/:id`            | GET     | Detail              |
| `/api/employees/:id/edit`       | POST    | Modifier            |
| `/api/employees/:id/delete`     | DELETE  | Supprimer           |

---

## 2. Departements (`/departments`)

### Champs d'un departement

| Champ       | Description                    |
| ----------- | ------------------------------ |
| `name`      | Nom du departement (requis)    |
| `description`| Description                   |
| `manager_id`| FK vers `employees` (manager)  |

### API

| Endpoint                           | Methode | Description         |
| ---------------------------------- | ------- | ------------------- |
| `/api/departments`                 | GET     | Liste               |
| `/api/departments/create`          | POST    | Creer               |
| `/api/departments/:id/edit`        | POST    | Modifier            |
| `/api/departments/:id/delete`      | DELETE  | Supprimer           |

---

## 3. Presences / Pointage (`/attendance`)

### Principe

Pointage entree/sortie quotidien pour chaque employe.

### Champs d'un pointage

| Champ         | Description                           |
| ------------- | ------------------------------------- |
| `employee_id` | FK vers `employees`                   |
| `check_in`    | Heure d'entree (timestamp)            |
| `check_out`   | Heure de sortie (timestamp, nullable) |
| `status`      | `present`, `late`, `absent`, `leave`  |

### Affichage

- **Nouveau pointage** : Select employe + bouton Entree
- **Tableau du jour** : Employe, Poste, Entree, Sortie, Statut, Action (Sortie)

### API

| Endpoint                          | Methode | Description              |
| --------------------------------- | ------- | ------------------------ |
| `/api/attendance/today`           | GET     | Pointages du jour        |
| `/api/attendance/check_in`        | POST    | Enregistrer entree       |
| `/api/attendance/check_out`       | POST    | Enregistrer sortie       |

---

## 4. Conges (`/leaves`)

### Types de conges

| Type        | Description           |
| ----------- | --------------------- |
| `annual`    | Conge annuel          |
| `sick`      | Conge maladie         |
| `personal`  | Conge personnel       |
| `maternity` | Conge maternite       |
| `other`     | Autre                 |

### Champs d'une demande de conge

| Champ         | Description                           |
| ------------- | ------------------------------------- |
| `employee_id` | FK vers `employees`                   |
| `type`        | Type de conge                         |
| `start_date`  | Date de debut                         |
| `end_date`    | Date de fin                           |
| `reason`      | Motif de la demande                   |
| `status`      | `pending`, `approved`, `rejected`     |

### Workflow

1. Creation de la demande (status: `pending`)
2. Approbation (`PUT /leaves/approve/:id`) ou Rejet (`PUT /leaves/reject/:id`)
3. Seules les demandes `pending` peuvent etre approuvees/refusees

### API

| Endpoint                      | Methode | Description             |
| ----------------------------- | ------- | ----------------------- |
| `/api/leaves`                 | GET     | Liste avec filtres      |
| `/api/leaves`                 | POST    | Creer demande           |
| `/api/leaves/approve/:id`     | PUT     | Approuver               |
| `/api/leaves/reject/:id`      | PUT     | Refuser                 |

---

## 5. Paie (`/payroll`)

### Principe

Calcul automatique des fiches de paie pour une periode donnee.

### Champs d'une fiche de paie

| Champ              | Description                        |
| ------------------ | ---------------------------------- |
| `employee_id`      | FK vers `employees`                |
| `period_start`     | Debut de periode                   |
| `period_end`       | Fin de periode                     |
| `base_salary`      | Salaire de base                    |
| `social_security`  | Cotisations sociales (CNSS)        |
| `tax`              | Impot sur le revenu                |
| `net_salary`       | Salaire net                        |
| `status`           | `draft`, `calculated`, `paid`      |

### Statuts

| Statut       | Label     | Action possible        |
| ------------ | --------- | ---------------------- |
| `draft`      | Brouillon | -                      |
| `calculated` | Calcule   | Marquer comme paye     |
| `paid`       | Payee     | -                      |

### Processus

1. Selectionner la periode (debut/fin)
2. Cliquer sur "Calculer" (`POST /payroll/calculate`)
3. Les fiches de paie sont generees pour tous les employes actifs
4. Marquer comme payee individuellement

### API

| Endpoint                       | Methode | Description           |
| ------------------------------ | ------- | --------------------- |
| `/api/payroll`                 | GET     | Liste fiches de paie  |
| `/api/payroll/calculate`       | POST    | Calculer la paie      |
| `/api/payroll/mark_paid/:id`   | PUT     | Marquer comme payee   |

---

## Fichiers lies

| Fichier                                | Role                        |
| -------------------------------------- | --------------------------- |
| `src/pages/hr/EmployeesList.jsx`       | Liste employes              |
| `src/pages/hr/EmployeeForm.jsx`        | Formulaire employe          |
| `src/pages/hr/DepartmentsList.jsx`     | Liste departements          |
| `src/pages/hr/AttendancePage.jsx`      | Pointage                    |
| `src/pages/hr/LeavesPage.jsx`          | Demandes de conges          |
| `src/pages/hr/PayrollPage.jsx`         | Fiches de paie              |
| `application/controllers/api/Employees.php`   | API employes        |
| `application/controllers/api/Departments.php` | API departements     |
| `application/controllers/api/Attendance.php`  | API presences        |
| `application/controllers/api/Leaves.php`      | API conges            |
| `application/controllers/api/Payroll.php`     | API paie              |
| `application/models/Employee_model.php`  | Model employe              |
| `application/models/Department_model.php`| Model departement          |
| `application/models/Attendance_model.php`| Model presence             |
| `application/models/Leave_model.php`     | Model conge                |
| `application/models/Payroll_model.php`   | Model paie                 |
| `database/schema.sql`                   | Schema tables (lines 200+) |
