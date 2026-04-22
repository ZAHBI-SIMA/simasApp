export default {
  // ── Navigation ────────────────────────────────────────────────────────────
  nav: {
    home: 'Accueil',
    products: 'Produits',
    about: 'À propos',
    contact: 'Contact',
    login: 'Se connecter',
    dashboard: 'Tableau de bord',
    contracts: 'Mes contrats',
    claims: 'Sinistres',
    payments: 'Paiements',
    profile: 'Mon profil',
    logout: 'Déconnexion',
  },

  // ── Produits ──────────────────────────────────────────────────────────────
  products: {
    title: 'Nos produits d\'assurance',
    subtitle: 'Choisissez la protection adaptée à votre situation',
    viewFormulas: 'Voir les formules',
    chooseFormula: 'Choisir cette formule',
    monthlyPremium: 'Prime mensuelle',
    annualPremium: 'Prime annuelle',
    guarantees: 'Garanties incluses',
    individuelAccident: {
      name: 'Assurance Individuelle Accidents',
      description: 'Protection contre les accidents corporels individuels',
    },
    deces: {
      name: 'Assurance Décès',
      description: 'Couverture en cas de décès de l\'assuré',
    },
    secupro: {
      name: 'Assurance multi-professions',
      description: 'Couverture professionnelle sécurisée',
    },
    home: {
      name: 'Assurance Habitation',
      description: 'Couverture habitation et biens',
    },
  },

  // ── Souscription ──────────────────────────────────────────────────────────
  subscription: {
    title: 'Souscription',
    step1: 'Souscripteur',
    step2: 'Assuré & Documents',
    step3: 'Bénéficiaire',
    step4: 'Récapitulatif',
    next: 'Suivant',
    previous: 'Précédent',
    submit: 'Soumettre ma demande',
    fields: {
      fullName: 'Nom & Prénoms',
      phone: 'Numéro de téléphone',
      birthDate: 'Date de naissance',
      cniNumber: 'Numéro CNI',
      activityType: 'Type d\'activité',
      cniFile: 'Carte Nationale d\'Identité',
    },
    placeholders: {
      fullName: 'Ex: KONÉ Jean-Marie',
      phone: 'Ex: 0700000000',
      cniNumber: 'Ex: CI0000000000',
    },
  },

  // ── Éligibilité ───────────────────────────────────────────────────────────
  eligibility: {
    eligible: {
      title: 'Vous êtes éligible !',
      message: 'Vous êtes éligible. Finalisez votre souscription.',
      cta: 'Procéder au paiement',
    },
    notEligible: {
      title: 'Vous n\'êtes pas éligible',
      message: 'Vous n\'êtes pas éligible. Contactez-nous.',
      cta: 'Nous contacter',
    },
  },

  // ── Paiement ──────────────────────────────────────────────────────────────
  payment: {
    title: 'Paiement Wave CI',
    summary: 'Récapitulatif',
    wavePhone: 'Votre numéro Wave',
    confirm: 'Confirmer le paiement',
    waiting: 'En attente de confirmation Wave…',
    success: 'Paiement confirmé !',
    error: 'Échec du paiement',
    timeout: 'Délai expiré (15 min)',
  },

  // ── Auth ──────────────────────────────────────────────────────────────────
  auth: {
    login: {
      title: 'Connexion',
      phone: 'Numéro de téléphone',
      password: 'Mot de passe',
      submit: 'Se connecter',
      forgotPassword: 'Mot de passe oublié ?',
    },
    changePassword: {
      title: 'Changer votre mot de passe',
      subtitle: 'Pour votre sécurité, veuillez définir un nouveau mot de passe.',
      current: 'Mot de passe actuel',
      new: 'Nouveau mot de passe',
      submit: 'Confirmer',
    },
  },

  // ── Statuts contrats ──────────────────────────────────────────────────────
  status: {
    ACTIVE:           'Actif',
    PENDING_PAYMENT:  'En attente de paiement',
    DRAFT:            'Brouillon',
    NOT_ELIGIBLE:     'Non éligible',
    SUSPENDED:        'Suspendu',
    EXPIRED:          'Expiré',
    CANCELLED:        'Résilié',
    DECLARED:         'Déclaré',
    UNDER_REVIEW:     'En cours d\'examen',
    MISSING_DOCUMENTS: 'Pièces manquantes',
    VALIDATED:        'Validé',
    REJECTED:         'Rejeté',
    COMPENSATED:      'Indemnisé',
  },

  // ── Messages communs ──────────────────────────────────────────────────────
  common: {
    loading: 'Chargement…',
    error: 'Une erreur est survenue',
    save: 'Enregistrer',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    delete: 'Supprimer',
    edit: 'Modifier',
    download: 'Télécharger',
    required: 'Ce champ est obligatoire',
    back: 'Retour',
    seeAll: 'Voir tout',
  },
};
