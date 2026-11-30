# À FAIRE – Fonctionnalités non implémentées / retirées du cahier des charges

Ce fichier liste les fonctionnalités prévues dans le cahier des charges mais **non encore implémentées** dans AgileFlow, ou **retirées** du cahier des charges lors de la mise à jour. Elles constituent des évolutions futures possibles.

---

## Authentification et gestion des utilisateurs

- AUTH-03 : Consultation et modification du profil utilisateur.
- AUTH-05 : Activation / désactivation d'un compte utilisateur.
- AUTH-08 : Récupération du mot de passe.
- Gestion des sessions et déconnexion côté serveur (révocation de jeton).

## Gestion des projets

- (Implémenté) PROJ-05 : Associer une ou plusieurs équipes à un projet.
- (Implémenté) PROJ-06 : Définir un responsable du produit (Product Owner) par projet.
- (Implémenté) PROJ-07 : Archiver un projet.
- (Implémenté) PROJ-08 : Consulter l'historique d'un projet.

## Gestion des équipes

- (Implémenté) TEAM-06 : Attribuer une responsabilité à un membre d'équipe.
- (Implémenté) TEAM-07 : Associer une équipe à un projet (relation directe).

## Product Backlog

- BACK-08 : Réordonner les éléments du backlog par glisser-déposer selon leur priorité.

## Gestion des Sprints

- (Implémenté) SPR-09 : Consulter l'historique des Sprints.
- (Implémenté) SPR-10 : Consulter un rapport de Sprint.
- (Implémenté) Association d'une équipe Scrum à un Sprint.

## Gestion des tâches et Kanban

- TASK-08 : Consulter l'historique d'une tâche.
- TASK-09 : Filtrer les tâches par membre et par statut.
- Notification temps réel lors du déplacement d'une tâche.

## Rapports et statistiques (implémenté)

- (Implémenté) REP-01 : Tableau de bord détaillé par projet.
- (Implémenté) REP-02 : Nombre de tâches par statut.
- (Implémenté) REP-03 : Taux d'avancement des tâches.
- (Implémenté) REP-04 : Sprint Burndown (tâches restantes par sprint).
- (Implémenté) REP-05 : Vélocité de l'équipe.
- (Implémenté) REP-06 : Rapport d'un Sprint terminé.
- (Implémenté) REP-07 : Filtrage des rapports par période.
- (Implémenté) REP-08 : Export des rapports (CSV).

## Notifications (module non implémenté)

- NOTIF-01 : Notifier un utilisateur lorsqu'une tâche lui est assignée.
- NOTIF-02 : Notifier lors d'un commentaire pertinent.
- NOTIF-03 : Notifier les membres au démarrage d'un Sprint.
- NOTIF-04 : Notifier des événements importants d'un projet.
- NOTIF-05 : Afficher les notifications non lues.
- NOTIF-06 : Marquer une notification comme lue.
- NOTIF-07 : Consulter l'historique des notifications.
- Communication WebSocket en temps réel.

## Entités / données non exploitées

- ProjectMember : association utilisateur-projet avec rôle (backend présent, non utilisé côté frontend).
- ActivityHistory : conservation des événements importants (backend présent, aucune création).
- TaskHistory : historique des modifications de tâche (backend présent, aucune création).
- Notification : aucune création automatique dans les services.

## Autres améliorations possibles

- Pagination des listes côté frontend/backend.
- Recherche et filtres avancés.
- Tests unitaires et d'intégration complets.
- Documentation des API (Swagger) finalisée.
- Déploiement conteneurisé (Docker Compose) pour le frontend.
- Accessibilité et responsive avancés.
- Internationalisation (i18n).
- Gestion des pièces jointes et commentaires riches.
- Drag-and-drop pour le tableau Kanban.

---

**Note :** Ces éléments sont des pistes d'évolution. La version actuelle couvre le MVP fonctionnel décrit dans `docs/chaier-charge.md`.