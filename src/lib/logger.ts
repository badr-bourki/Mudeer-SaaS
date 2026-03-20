/**
 * Mudeer — Production-safe logger
 * In production (import.meta.env.PROD), all methods are no-ops.
 * In development, methods delegate to the browser console.
 *
 * Usage:
 *   import { logger } from '@/lib/logger'
 *   logger.info('Client loaded', { id })
 *   logger.warn('Plan limit reached')
 *   logger.error('Supabase error', err)
 */

type LogArgs = [message: string, ...rest: unknown[]]

const isProd = import.meta.env.PROD

function noop() {}

function makeLogger(level: 'log' | 'warn' | 'error') {
  if (isProd) return noop as (...args: LogArgs) => void
  return (...args: LogArgs) => {
    // eslint-disable-next-line no-console
    console[level](`[مدير]`, ...args)
  }
}

export const logger = {
  info: makeLogger('log'),
  warn: makeLogger('warn'),
  error: makeLogger('error'),
} as const
