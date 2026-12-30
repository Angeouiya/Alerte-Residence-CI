# Intégration Paiement Mobile Money & Abonnements

Alerte Résidence CI intègre les solutions de paiement par Mobile Money et carte bancaire les plus répandues en Côte d'Ivoire. Le paiement en ligne ne concerne que les propriétaires et agences. **Le séjour, lui, ne se paie pas sur la plateforme** : le voyageur envoie une demande de réservation, l'hôte l'accepte ou la refuse, chacun reçoit les coordonnées de l'autre et le séjour se règle directement entre eux.

La passerelle (`PaymentGateway`) sert deux usages, distingués par une colonne nullable sur `payments` :

- **Mise en avant d'une annonce** (`boostId`) : réglée par le propriétaire/l'agence, active le boost une fois le paiement validé.
- **Paiement d'abonnement SaaS** (`subscriptionId`) : réglé par le propriétaire/l'agence pour accéder aux fonctionnalités de gestion (voir `SubscriptionPlan`).

---

## 1. Passerelles et Opérateurs Supportés

- **Wave CI**
- **Orange Money CI**
- **MTN MoMo CI**
- **Moov Money CI**
- **Cartes Bancaires (Visa / Mastercard)**

---

## 2. Modes d'Exécution

1. **Mode Développement (`PAYMENT_DRIVER=mock`)** :
   - Simulateur de paiement intégré dans l'interface web, pour l'abonnement (`/abonnement/retour?mock=1`) comme pour la mise en avant (`/abonnement/retour?type=boost&mock=1`).
   - Permet de tester immédiatement la validation d'un abonnement ou d'une mise en avant sans débit réel.
2. **Mode Production (`PAYMENT_DRIVER=cinetpay`)** :
   - Redirection vers le guichet de paiement sécurisé CinetPay.
   - Webhook signé avec vérification HMAC SHA-256 (`x-token`).
   - Activation immédiate des droits d'accès après confirmation.
