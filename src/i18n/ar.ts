const ar = {
  // ── App ───────────────────────────────────────────────────
  app: {
    name: 'مدير',
    tagline: 'إدارة أعمالك بذكاء',
  },

  // ── Navigation ────────────────────────────────────────────
  nav: {
    dashboard: 'لوحة التحكم',
    clients: 'العملاء',
    invoices: 'الفواتير',
    expenses: 'المصاريف',
    products: 'المنتجات والخدمات',
    reports: 'التقارير',
    settings: 'الإعدادات',
    logout: 'تسجيل الخروج',
  },

  // ── Auth ─────────────────────────────────────────────────
  auth: {
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    logout: 'تسجيل الخروج',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    forgotPassword: 'نسيت كلمة المرور؟',
    noAccount: 'ليس لديك حساب؟',
    hasAccount: 'لديك حساب بالفعل؟',
    welcome: 'مرحباً بك في مدير',
    createAccount: 'إنشاء حساب جديد',
    loginBtn: 'تسجيل الدخول',
    registerBtn: 'إنشاء الحساب',
  },

  // ── Buttons ───────────────────────────────────────────────
  btn: {
    add: 'إضافة',
    edit: 'تعديل',
    delete: 'حذف',
    save: 'حفظ',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    close: 'إغلاق',
    search: 'بحث',
    filter: 'تصفية',
    export: 'تصدير',
    print: 'طباعة',
    send: 'إرسال',
    download: 'تحميل',
    preview: 'معاينة',
    viewAll: 'عرض الكل',
    new: 'جديد',
    back: 'رجوع',
    next: 'التالي',
    loading: 'جاري التحميل...',
    saving: 'جاري الحفظ...',
    upgrade: 'ترقية الخطة',
  },

  // ── Plan names ────────────────────────────────────────────
  plans: {
    trial: 'تجريبي',
    starter: 'مبتدئ',
    pro: 'احترافي',
    business: 'أعمال',
    freeTrialDays: '60 يوم مجاناً',
    perMonth: '/شهر',
    unlimited: 'غير محدود',
    clients: 'عميل',
    users: 'مستخدم',
    currentPlan: 'خطتك الحالية',
    upgrade: 'ترقية',
    downgrade: 'خفض الخطة',
    whatsapp: 'واتساب',
    includedFeatures: 'المزايا المضمنة',
  },

  // ── Form fields ───────────────────────────────────────────
  fields: {
    name: 'الاسم',
    nameFr: 'الاسم بالفرنسية',
    company: 'اسم الشركة',
    ice: 'ICE',
    rc: 'RC',
    if: 'IF',
    patente: 'رقم التعريف المهني',
    iban: 'IBAN',
    bankName: 'اسم البنك',
    address: 'العنوان',
    city: 'المدينة',
    phone: 'الهاتف',
    email: 'البريد الإلكتروني',
    notes: 'ملاحظات',
    status: 'الحالة',
    category: 'الفئة',
    description: 'الوصف',
    descriptionFr: 'الوصف بالفرنسية',
    quantity: 'الكمية',
    unitPrice: 'سعر الوحدة',
    unit: 'الوحدة',
    tvaRate: 'TVA',
    discount: 'الخصم',
    date: 'التاريخ',
    dueDate: 'تاريخ الاستحقاق',
    amount: 'المبلغ',
    subtotal: 'المجموع قبل TVA',
    total: 'المجموع الإجمالي',
    currency: 'العملة',
    logo: 'الشعار',
    language: 'اللغة',
  },

  // ── Invoice fields ────────────────────────────────────────
  invoice: {
    title: 'فاتورة',
    new: 'فاتورة جديدة',
    number: 'رقم الفاتورة',
    date: 'تاريخ الإصدار',
    dueDate: 'تاريخ الاستحقاق',
    client: 'العميل',
    items: 'السطور',
    addItem: 'إضافة سطر',
    removeItem: 'حذف السطر',
    fromCatalog: 'من الكتالوج',
    subtotal: 'مجموع HT',
    tva: 'TVA',
    total: 'المجموع TTC',
    notes: 'ملاحظات',
    send: 'إرسال الفاتورة',
    markPaid: 'تحديد كمدفوعة',
    generatePdf: 'تحميل PDF',
    sendWhatsapp: 'إرسال عبر واتساب',
    lang: 'لغة الفاتورة',
    companyInfo: 'معلومات الشركة',
    paymentTerms: 'شروط الدفع',
  },

  // ── Invoice statuses ─────────────────────────────────────
  status: {
    draft: 'مسودة',
    sent: 'مرسلة',
    paid: 'مدفوعة',
    late: 'متأخرة',
    cancelled: 'ملغاة',
    active: 'نشط',
    inactive: 'غير نشط',
    prospect: 'عميل محتمل',
    all: 'الكل',
    trial: 'تجريبي',
    pastDue: 'متأخر',
  },

  // ── Dashboard ─────────────────────────────────────────────
  dashboard: {
    title: 'لوحة التحكم',
    welcome: 'مرحباً',
    revenueMTD: 'الإيرادات هذا الشهر',
    invoicesTotal: 'إجمالي الفواتير',
    clientsTotal: 'إجمالي العملاء',
    outstanding: 'المبالغ المعلقة',
    recentInvoices: 'آخر الفواتير',
    monthlyRevenue: 'الإيرادات الشهرية',
    revenueMAD: 'الإيرادات (DH)',
  },

  // ── Clients ───────────────────────────────────────────────
  clients: {
    title: 'العملاء',
    new: 'إضافة عميل',
    search: 'بحث عن عميل...',
    noClients: 'لا يوجد عملاء',
    limitReached: 'لقد وصلت إلى الحد الأقصى للعملاء',
    deleteConfirm: 'هل أنت متأكد من حذف هذا العميل؟',
    totalClients: 'إجمالي العملاء',
    of: 'من أصل',
  },

  // ── Products ──────────────────────────────────────────────
  products: {
    title: 'المنتجات والخدمات',
    new: 'إضافة منتج/خدمة',
    noProducts: 'لا توجد منتجات أو خدمات',
    type: {
      product: 'منتج',
      service: 'خدمة',
    },
  },

  // ── Expenses ──────────────────────────────────────────────
  expenses: {
    title: 'المصاريف',
    new: 'إضافة مصروف',
    total: 'إجمالي المصاريف',
    noExpenses: 'لا توجد مصاريف',
    categories: {
      rent: 'إيجار',
      utilities: 'فواتير',
      transport: 'نقل',
      office: 'مكتب',
      marketing: 'تسويق',
      salary: 'رواتب',
      taxes: 'ضرائب',
      other: 'أخرى',
    },
    recurring: 'متكرر',
  },

  // ── Reports ───────────────────────────────────────────────
  reports: {
    title: 'التقارير',
    revenue: 'تقرير الإيرادات',
    expenses: 'تقرير المصاريف',
    clients: 'تقرير العملاء',
    period: 'الفترة',
  },

  // ── Settings ──────────────────────────────────────────────
  settings: {
    title: 'الإعدادات',
    company: 'معلومات الشركة',
    subscription: 'الاشتراك',
    profile: 'الملف الشخصي',
    whatsapp: 'تكامل واتساب',
    whatsappLocked: 'هذه الميزة متاحة في خطة Pro وما فوق',
    save: 'حفظ الإعدادات',
    saved: 'تم حفظ الإعدادات',
    language: 'اللغة',
    selectLanguage: 'اختر اللغة',
    arabic: 'العربية',
    french: 'الفرنسية',
    paymentPortal: 'بوابة الدفع',
  },

  // ── Months ────────────────────────────────────────────────
  months: {
    jan: 'يناير', feb: 'فبراير', mar: 'مارس', apr: 'أبريل',
    may: 'ماي', jun: 'يونيو', jul: 'يوليوز', aug: 'غشت',
    sep: 'شتنبر', oct: 'أكتوبر', nov: 'نونبر', dec: 'دجنبر',
  },

  // ── Errors ────────────────────────────────────────────────
  errors: {
    required: 'هذا الحقل مطلوب',
    email: 'البريد الإلكتروني غير صالح',
    phone: 'رقم الهاتف غير صالح (06/07/05/08 + 8 أرقام)',
    ice: 'رقم ICE يجب أن يتكون من 15 رقماً',
    passwordMin: 'كلمة المرور 8 أحرف على الأقل',
    passwordMismatch: 'كلمتا المرور غير متطابقتين',
    loginFailed: 'بيانات الدخول غلط',
    alreadyRegistered: 'البريد مسجل من قبل',
    generic: 'حدث خطأ، حاول مجدداً',
    network: 'خطأ في الاتصال، تحقق من الإنترنت',
    planLimit: 'لقد وصلت إلى حد خطتك الحالية',
    unauthorized: 'غير مصرح، سجّل الدخول مجدداً',
  },

  // ── Misc ──────────────────────────────────────────────────
  misc: {
    noData: 'لا توجد بيانات',
    loading: 'جاري التحميل...',
    search: 'بحث...',
    currency: 'DH',
    or: 'أو',
    and: 'و',
    of: 'من',
    total: 'المجموع',
    yes: 'نعم',
    no: 'لا',
    actions: 'الإجراءات',
    details: 'التفاصيل',
    edit: 'تعديل',
    delete: 'حذف',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    deleteConfirm: 'هل أنت متأكد من الحذف؟ لا يمكن التراجع.',
  },
} as const

export default ar
export type ArabicTranslations = typeof ar
