export * from './error-codes.constant';
export * from './regex.constant';

/**
 * Application Constants
 */
export const APP_CONSTANTS = {
  DEFAULT_PAGE_SIZE: 50,
  MAX_PAGE_SIZE: 100,
  API_VERSION: 'v1',
  DEFAULT_TIMEOUT: 30000, // 30 seconds
  MAX_RETRY_ATTEMPTS: 3,
} as const;

/**
 * Security Constants
 */
export const SECURITY_CONSTANTS = {
  BCRYPT_ROUNDS: 10,
  API_KEY_LENGTH: 32,
  API_KEY_PREFIX_LIVE: 'pk_live_',
  API_KEY_PREFIX_TEST: 'pk_test_',
  RATE_LIMIT_TTL: 60, // seconds
  RATE_LIMIT_MAX: 100, // requests per TTL
} as const;

/**
 * FreeSWITCH Constants
 */
export const FREESWITCH_CONSTANTS = {
  DEFAULT_SIP_DOMAIN: 'sip.telnyx.com',
  DEFAULT_SIP_PORT: 5060,
  ESL_HOST: process.env.FREESWITCH_ESL_HOST || 'localhost',
  ESL_PORT: parseInt(process.env.FREESWITCH_ESL_PORT || '8021', 10),
  ESL_PASSWORD: process.env.FREESWITCH_ESL_PASSWORD || 'ClueCon',
} as const;

