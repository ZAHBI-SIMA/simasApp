/**
 * Flux de souscription complètement implémenté
 * 
 * Ce fichier documente le flux end-to-end du bouton "Continuer la souscription"
 * depuis la sélection du produit jusqu'au paiement Wave.
 */

// ═══════════════════════════════════════════════════════════════════════════
// FRONTEND: ProductView.vue → SubscriptionView.vue
// ═══════════════════════════════════════════════════════════════════════════

/**
 * ÉTAPE 1: Sélection de la formule sur ProductView
 * 
 * L'utilisateur sélectionne une classe d'activité et clique sur "Souscrire"
 * Cela route vers: /souscrire/:formulaId?class=1
 */
{
  path: '/souscrire/:formulaId',
  name: 'Subscription',
  component: SubscriptionView,
  // query params: { class: '1' | '2' | '3' | '4' }
}

/**
 * ÉTAPE 2: Flux SubscriptionView (4 étapes)
 */

// Step 1: Informations (formulaire complet)
//   - Souscripteur: nom, téléphone
//   - Assuré: nom, téléphone, date de naissance, CNI, profession, classe
//   - Bénéficiaire: nom, téléphone
//   - Options: Décès TC, Indemnité Journalière
//   CTA: "Vérifier mes informations" → goToStep2()
//   
//   Pour santé: passe par Step 2 (Health)
//   Pour autres: passe directement à Step 3 (Recap)

// Step 2: Health (optionnel, santé uniquement)
//   - Questionnaire d'assurabilité (RelaxSanté)
//   - Calcul du niveau de risque
//   - Affichage du verdict

// Step 3: Récapitulatif
//   - Affichage synthétique de tous les choix
//   - Prime totale calculée
//   - CTA: "Procéder au paiement Wave" → goToStep3()

// Step 4: Paiement Wave
//   - Montant à payer
//   - Étapes du paiement (3 points)
//   - Input: Numéro Wave
//   - CTA: "Payer XXX FCFA avec Wave" → submitPayment()

// ═══════════════════════════════════════════════════════════════════════════
// FRONTEND: Service et API
// ═══════════════════════════════════════════════════════════════════════════

/**
 * productsService.createSubscription(payload)
 * 
 * POST /api/subscriptions
 * 
 * Payload:
 * {
 *   formulaId: string;
 *   subscriberName: string;
 *   subscriberPhone: string;
 *   insuredName: string;
 *   insuredPhone: string;
 *   insuredBirthDate: string (ISO 8601);
 *   insuredCniNumber: string;
 *   activityType: string;
 *   activityClass: '1' | '2' | '3' | '4';
 *   beneficiaryName: string;
 *   beneficiaryPhone: string;
 *   option1: boolean;
 *   option2DailyAmount: number | null;
 *   wavePhone: string;
 *   healthAssessment?: HealthRiskAssessment;
 * }
 * 
 * Réponse:
 * {
 *   success: true;
 *   message: string;
 *   data: {
 *     subscriptionId: string;        // ID BD de la souscription
 *     waveRedirectUrl: string;       // URL pour redirection Wave
 *     status: SubscriptionStatus;    // PENDING_PAYMENT | NOT_ELIGIBLE | ...
 *   }
 * }
 */

// ═══════════════════════════════════════════════════════════════════════════
// BACKEND: Contrôleur (subscriptions.controller.ts)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * createSubscription(req, res)
 * 
 * 1. Validation des champs (17 champs obligatoires)
 * 2. Récupération de la formule (vérifier existe)
 * 3. Calcul de l'âge et éligibilité
 *    - Non éligible si < 15 ou > 65 ans
 *    - Retour early avec status: NOT_ELIGIBLE
 * 4. Calcul de la prime totale
 *    - Base: pricingGrid[class]
 *    - Option 1: + option1Surcharge
 *    - Option 2: + option2Surcharges[class]
 * 5. Création en BD avec prisma.subscription.create({
 *    - status: PENDING_PAYMENT (par défaut)
 *    - Toutes les données du formulaire
 *    - Champs calculés: age, premium, éligibilité
 * 6. Détermination du statut final
 *    - Si non éligible: NOT_ELIGIBLE
 *    - Si santé niveau 3-4: PENDING_MEDICAL_REVIEW
 *    - Sinon: PENDING_PAYMENT
 * 7. Génération de l'URL Wave
 *    - Paramètres: subscriptionId, phone, amount, callback
 * 8. Retour de { subscriptionId, waveRedirectUrl, status }
 */

// ═══════════════════════════════════════════════════════════════════════════
// SCÉNARIOS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * SCÉNARIO 1: Utilisateur éligible → Paiement
 */
// Âge: 35 ans (✓ entre 15-65)
// Classe: 2
// Options: Aucune
// → Status: PENDING_PAYMENT
// → Redirection Wave avec montant premium pour classe 2

/**
 * SCÉNARIO 2: Utilisateur trop jeune
 */
// Âge: 10 ans
// → Status: NOT_ELIGIBLE
// → Pas de redirection Wave
// → Message d'erreur: "Âge 10 ans — Éligibilité : 15–65 ans"

/**
 * SCÉNARIO 3: Utilisateur trop âgé
 */
// Âge: 72 ans
// → Status: NOT_ELIGIBLE
// → Pas de redirection Wave
// → Message d'erreur: "Âge 72 ans — Éligibilité : 15–65 ans"

/**
 * SCÉNARIO 4: Produit santé, évaluation niveau 4
 */
// Produit: RelaxSanté
// Pathologies déclarées: Hypertension + Diabète
// Niveau risque: 4
// → Status: PENDING_MEDICAL_REVIEW
// → Pas de redirection Wave
// → Message: "Souscription en attente de validation médicale"

/**
 * SCÉNARIO 5: Produit santé, évaluation niveau 5 (blocage)
 */
// Produit: RelaxSanté
// Pathologies déclarées: Cancers multiples
// Niveau risque: 5
// → Bouton "Souscrire" désactivé dans le HealthRiskResult
// → Ne peut pas soumettre

// ═══════════════════════════════════════════════════════════════════════════
// BASE DE DONNÉES: Subscription
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Champs créés:
 * 
 * id: cuid()
 * productId: string (FK)
 * formulaId: string (FK)
 * clientId: string | null (créé après paiement)
 * status: SubscriptionStatus
 * 
 * subscriberName: string
 * subscriberPhone: string
 * insuredName: string
 * insuredPhone: string
 * insuredBirthDate: DateTime
 * insuredCniNumber: string
 * activityType: string
 * activityClass: ActivityClass ('CLASS_1' | 'CLASS_2' | 'CLASS_3' | 'CLASS_4')
 * beneficiaryName: string
 * beneficiaryPhone: string
 * 
 * selectedOptions: Json { option1: boolean, option2: { ... } | null }
 * 
 * isEligible: boolean
 * eligibilityAge: int
 * eligibilityReason: string | null
 * 
 * declaredPathologies: string[] (codes pathologies santé)
 * assessedRiskLevel: int (1-5)
 * assessedRiskReasons: Json (règles déclenchées)
 * 
 * waveTransactionId: string (unique)
 * wavePhoneNumber: string
 * waveStatus: string ('pending' | 'success' | 'failed')
 * waveCallbackPayload: Json
 * paymentAttempts: int
 * lastPaymentAttemptAt: DateTime
 * paidAt: DateTime | null
 * 
 * contractNumber: string (unique)
 * contractPdfUrl: string | null
 * startDate: DateTime | null
 * endDate: DateTime | null
 * 
 * formulaVersion: int
 * premiumPaid: Decimal
 * premiumFrequency: string ('annual' | 'monthly')
 * 
 * createdAt: DateTime
 * updatedAt: DateTime
 */

// ═══════════════════════════════════════════════════════════════════════════
// TESTS À EFFECTUER
// ═══════════════════════════════════════════════════════════════════════════

/**
 * ✓ Frontend compile sans erreurs
 * ✓ Backend compile sans erreurs (nouvelles routes)
 * □ POST /api/subscriptions accepte le payload
 * □ Validation échoue si données manquantes
 * □ Calcul de prime correct
 * □ Éligibilité calculée correctement
 * □ Souscription créée en BD
 * □ URL Wave retournée
 * □ Redirection Wave fonctionne
 * □ Callback Wave traité
 * □ Contrat généré automatiquement
 */

// ═══════════════════════════════════════════════════════════════════════════
// AMÉLIORATIONS FUTURES (Phase 2/3)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 1. Intégration SDK Wave réel
 *    - Remplacer generateWaveRedirectUrl() par API Wave réelle
 *    - Webhook pour callback paiement
 *
 * 2. Génération du contrat PDF
 *    - Après paiement confirmé
 *    - Upload S3
 *    - Email au client
 *
 * 3. Révision médicale (niveau 3-4)
 *    - Interface admin pour médecin-conseil
 *    - Approbation/Refus
 *    - Email notification client
 *
 * 4. Espace client
 *    - Consultation des souscriptions
 *    - Téléchargement du contrat
 *    - Gestion sinistres
 *
 * 5. Améliorations UX
 *    - Sauvegarder automatiquement le brouillon
 *    - Reprendre une souscription incomplète
 *    - Historique des tentatives
 */
