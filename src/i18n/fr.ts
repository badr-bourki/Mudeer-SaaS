const fr = {
  // ── App ───────────────────────────────────────────────────
  app: {
    name: 'Mudeer',
    tagline: 'Gérez votre activité intelligemment',
  },

  // ── Navigation ────────────────────────────────────────────
  nav: {
    dashboard: 'Tableau de bord',
    clients: 'Clients',
    invoices: 'Factures',
    expenses: 'Dépenses',
    products: 'Produits & Services',
    reports: 'Rapports',
    settings: 'Paramètres',
    logout: 'Se déconnecter',
  },

  // ── Auth ─────────────────────────────────────────────────
  auth: {
    login: 'Connexion',
    register: "Créer un compte",
    logout: 'Se déconnecter',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    forgotPassword: 'Mot de passe oublié ?',
    noAccount: 'Pas encore de compte ?',
    hasAccount: 'Déjà un compte ?',
    welcome: 'Bienvenue sur Mudeer',
    createAccount: 'Créer un compte',
    loginBtn: 'Se connecter',
    registerBtn: 'Créer mon compte',
  },

  // ── Buttons ───────────────────────────────────────────────
  btn: {
    add: 'Ajouter',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Enregistrer',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    close: 'Fermer',
    search: 'Rechercher',
    filter: 'Filtrer',
    export: 'Exporter',
    print: 'Imprimer',
    send: 'Envoyer',
    download: 'Télécharger',
    preview: 'Aperçu',
    viewAll: 'Voir tout',
    new: 'Nouveau',
    back: 'Retour',
    next: 'Suivant',
    loading: 'Chargement...',
    saving: 'Enregistrement...',
    upgrade: "Mettre à niveau",
  },

  // ── Plan names ────────────────────────────────────────────
  plans: {
    trial: 'Essai',
    starter: 'Starter',
    pro: 'Pro',
    business: 'Business',
    freeTrialDays: '60 jours gratuits',
    perMonth: '/mois',
    unlimited: 'Illimité',
    clients: 'clients',
    users: 'utilisateurs',
    currentPlan: 'Votre abonnement',
    upgrade: 'Passer à',
    downgrade: 'Rétrograder',
    whatsapp: 'WhatsApp',
    includedFeatures: 'Fonctionnalités incluses',
  },

  // ── Form fields ───────────────────────────────────────────
  fields: {
    name: 'Nom',
    nameFr: 'Nom en français',
    company: "Nom de l'entreprise",
    ice: 'ICE',
    rc: 'RC',
    if: 'IF',
    patente: 'Taxe professionnelle',
    iban: 'IBAN',
    bankName: 'Banque',
    address: 'Adresse',
    city: 'Ville',
    phone: 'Téléphone',
    email: 'Adresse e-mail',
    notes: 'Notes',
    status: 'Statut',
    category: 'Catégorie',
    description: 'Description',
    descriptionFr: 'Description en français',
    quantity: 'Quantité',
    unitPrice: 'Prix unitaire',
    unit: 'Unité',
    tvaRate: 'TVA',
    discount: 'Remise',
    date: 'Date',
    dueDate: "Date d'échéance",
    amount: 'Montant',
    subtotal: 'Total HT',
    total: 'Total TTC',
    currency: 'Devise',
    logo: 'Logo',
    language: 'Langue',
  },

  // ── Invoice fields ────────────────────────────────────────
  invoice: {
    title: 'Facture',
    new: 'Nouvelle facture',
    number: 'N° Facture',
    date: "Date d'émission",
    dueDate: "Date d'échéance",
    client: 'Client',
    items: 'Lignes',
    addItem: 'Ajouter une ligne',
    removeItem: 'Supprimer',
    fromCatalog: 'Depuis le catalogue',
    subtotal: 'Total HT',
    tva: 'TVA',
    total: 'Total TTC',
    notes: 'Notes',
    send: 'Envoyer la facture',
    markPaid: 'Marquer comme payée',
    generatePdf: 'Télécharger PDF',
    sendWhatsapp: 'Envoyer via WhatsApp',
    lang: 'Langue de la facture',
    companyInfo: "Informations de l'entreprise",
    paymentTerms: 'Conditions de paiement',
  },

  // ── Invoice statuses ─────────────────────────────────────
  status: {
    draft: 'Brouillon',
    sent: 'Envoyée',
    paid: 'Payée',
    late: 'En retard',
    cancelled: 'Annulée',
    active: 'Actif',
    inactive: 'Inactif',
    prospect: 'Prospect',
    all: 'Tout',
    trial: 'Essai',
    pastDue: 'En souffrance',
  },

  // ── Dashboard ─────────────────────────────────────────────
  dashboard: {
    title: 'Tableau de bord',
    welcome: 'Bonjour',
    revenueMTD: 'Revenus ce mois',
    invoicesTotal: 'Total factures',
    clientsTotal: 'Total clients',
    outstanding: 'En attente',
    recentInvoices: 'Dernières factures',
    monthlyRevenue: 'Revenus mensuels',
    revenueMAD: 'Revenus (DH)',
  },

  // ── Clients ───────────────────────────────────────────────
  clients: {
    title: 'Clients',
    new: 'Ajouter un client',
    search: 'Rechercher un client...',
    noClients: 'Aucun client',
    limitReached: 'Limite de clients atteinte',
    deleteConfirm: 'Confirmer la suppression de ce client ?',
    totalClients: 'Total clients',
    of: 'sur',
  },

  // ── Products ──────────────────────────────────────────────
  products: {
    title: 'Produits & Services',
    new: 'Ajouter un produit/service',
    noProducts: 'Aucun produit ou service',
    type: {
      product: 'Produit',
      service: 'Service',
    },
  },

  // ── Expenses ──────────────────────────────────────────────
  expenses: {
    title: 'Dépenses',
    new: 'Ajouter une dépense',
    total: 'Total dépenses',
    noExpenses: 'Aucune dépense',
    categories: {
      rent: 'Loyer',
      utilities: 'Charges',
      transport: 'Transport',
      office: 'Fournitures',
      marketing: 'Marketing',
      salary: 'Salaires',
      taxes: 'Impôts',
      other: 'Autres',
    },
    recurring: 'Récurrent',
  },

  // ── Reports ───────────────────────────────────────────────
  reports: {
    title: 'Rapports',
    revenue: "Rapport de revenus",
    expenses: 'Rapport de dépenses',
    clients: 'Rapport clients',
    period: 'Période',
  },

  // ── Settings ──────────────────────────────────────────────
  settings: {
    title: 'Paramètres',
    company: "Informations de l'entreprise",
    subscription: 'Abonnement',
    profile: 'Profil',
    whatsapp: 'Intégration WhatsApp',
    whatsappLocked: 'Disponible à partir du plan Pro',
    save: 'Enregistrer',
    saved: 'Paramètres sauvegardés',
    language: 'Langue',
    selectLanguage: 'Choisir la langue',
    arabic: 'Arabe',
    french: 'Français',
    paymentPortal: 'Portail de paiement',
  },

  // ── Months ────────────────────────────────────────────────
  months: {
    jan: 'janvier', feb: 'février', mar: 'mars', apr: 'avril',
    may: 'mai', jun: 'juin', jul: 'juillet', aug: 'août',
    sep: 'septembre', oct: 'octobre', nov: 'novembre', dec: 'décembre',
  },

  // ── Errors ────────────────────────────────────────────────
  errors: {
    required: 'Ce champ est obligatoire',
    email: 'Adresse e-mail invalide',
    phone: 'Numéro invalide (06/07/05/08 + 8 chiffres)',
    ice: "L'ICE doit comporter 15 chiffres",
    passwordMin: 'Le mot de passe doit contenir au moins 8 caractères',
    passwordMismatch: 'Les mots de passe ne correspondent pas',
    loginFailed: 'Identifiants incorrects',
    alreadyRegistered: 'Email déjà utilisé',
    generic: 'Une erreur est survenue',
    network: 'Erreur réseau, vérifiez votre connexion',
    planLimit: 'Limite de votre abonnement atteinte',
    unauthorized: 'Non autorisé, veuillez vous reconnecter',
  },

  // ── Misc ──────────────────────────────────────────────────
  misc: {
    noData: 'Aucune donnée',
    loading: 'Chargement...',
    search: 'Rechercher...',
    currency: 'DH',
    or: 'ou',
    and: 'et',
    of: 'sur',
    total: 'Total',
    yes: 'Oui',
    no: 'Non',
    actions: 'Actions',
    details: 'Détails',
    edit: 'Modifier',
    delete: 'Supprimer',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    deleteConfirm: 'Confirmer la suppression ? Cette action est irréversible.',
  },
} as const

export default fr
export type FrenchTranslations = typeof fr
