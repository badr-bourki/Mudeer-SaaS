import type { BilingualError } from '@/types'

// ── Supabase error patterns ────────────────────────────────────

const ERROR_MAP: { pattern: string | RegExp; message: BilingualError }[] = [
  {
    pattern: 'Invalid login credentials',
    message: { ar: 'بيانات الدخول غلط', fr: 'Identifiants incorrects' },
  },
  {
    pattern: 'User already registered',
    message: { ar: 'البريد مسجل من قبل', fr: 'Email déjà utilisé' },
  },
  {
    pattern: 'Email not confirmed',
    message: {
      ar: 'يرجى تأكيد بريدك الإلكتروني أولاً',
      fr: 'Veuillez confirmer votre adresse e-mail',
    },
  },
  {
    pattern: 'Password should be at least',
    message: {
      ar: 'كلمة المرور قصيرة جداً (8 أحرف على الأقل)',
      fr: 'Mot de passe trop court (8 caractères minimum)',
    },
  },
  {
    pattern: 'JWT expired',
    message: {
      ar: 'انتهت مدة الجلسة، سجّل الدخول مجدداً',
      fr: 'Session expirée, veuillez vous reconnecter',
    },
  },
  {
    pattern: /rate.?limit/i,
    message: {
      ar: 'طلبات كثيرة، انتظر قليلاً ثم حاول مجدداً',
      fr: 'Trop de requêtes, attendez un moment',
    },
  },
  {
    pattern: /network|fetch/i,
    message: {
      ar: 'خطأ في الاتصال، تحقق من الإنترنت',
      fr: 'Erreur réseau, vérifiez votre connexion',
    },
  },
  {
    pattern: /duplicate|unique violation/i,
    message: {
      ar: 'هذا السجل موجود بالفعل',
      fr: 'Cet enregistrement existe déjà',
    },
  },
  {
    pattern: /foreign key/i,
    message: {
      ar: 'لا يمكن تنفيذ العملية: يوجد مرتبطات بهذا السجل',
      fr: 'Impossible : des enregistrements liés existent',
    },
  },
]

const DEFAULT_ERROR: BilingualError = {
  ar: 'حدث خطأ، حاول مجدداً',
  fr: 'Une erreur est survenue',
}

/**
 * Parse a Supabase (or any) error into a bilingual message.
 */
export function parseSupabaseError(error: unknown): BilingualError {
  let message = ''

  if (error instanceof Error) {
    message = error.message
  } else if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error
  ) {
    message = String((error as Record<string, unknown>).message)
  } else if (typeof error === 'string') {
    message = error
  }

  for (const { pattern, message: bilingual } of ERROR_MAP) {
    if (typeof pattern === 'string') {
      if (message.includes(pattern)) return bilingual
    } else {
      if (pattern.test(message)) return bilingual
    }
  }

  return DEFAULT_ERROR
}

/**
 * Extract the localized string from a BilingualError.
 */
export function getBilingualMessage(
  err: BilingualError,
  lang: 'ar' | 'fr' = 'ar',
): string {
  return err[lang]
}

// ── Static error constants (backward compat) ──────────────────

export const ERRORS = {
  required: { ar: 'هذا الحقل مطلوب', fr: 'Ce champ est obligatoire' },
  email: { ar: 'البريد الإلكتروني غير صالح', fr: 'Adresse e-mail invalide' },
  phone: {
    ar: 'رقم الهاتف غير صالح (06/07/05/08 + 8 أرقام)',
    fr: 'Numéro invalide (06/07/05/08 + 8 chiffres)',
  },
  ice: {
    ar: 'رقم ICE يجب أن يتكون من 15 رقماً',
    fr: "L'ICE doit comporter 15 chiffres",
  },
  passwordMin: {
    ar: 'كلمة المرور 8 أحرف على الأقل',
    fr: 'Le mot de passe doit contenir au moins 8 caractères',
  },
  passwordMismatch: {
    ar: 'كلمتا المرور غير متطابقتين',
    fr: 'Les mots de passe ne correspondent pas',
  },
  loginFailed: { ar: 'بيانات الدخول غلط', fr: 'Identifiants incorrects' },
  networkError: {
    ar: 'خطأ في الاتصال، تحقق من الإنترنت',
    fr: 'Erreur réseau, vérifiez votre connexion',
  },
  planLimitClients: {
    ar: 'لقد وصلت إلى الحد الأقصى للعملاء في خطتك الحالية',
    fr: 'Limite de clients atteinte pour votre abonnement',
  },
  unauthorized: {
    ar: 'غير مصرح، سجّل الدخول مجدداً',
    fr: 'Non autorisé, veuillez vous reconnecter',
  },
  generic: { ar: 'حدث خطأ، حاول مجدداً', fr: 'Une erreur est survenue' },
} as const satisfies Record<string, BilingualError>
