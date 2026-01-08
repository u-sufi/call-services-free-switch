/**
 * Regular Expression Constants
 * Common regex patterns for validation
 */
export const REGEX_PATTERNS = {
  // Phone number (E.164 format)
  PHONE: /^\+[1-9]\d{1,14}$/,
  
  // Email
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  
  // UUID v4
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  
  // API Key format
  API_KEY: /^pk_(live|test)_[a-zA-Z0-9_-]{32}$/,
  
  // SIP Extension (3-5 digits)
  SIP_EXTENSION: /^[1-9]\d{2,4}$/,
  
  // Password (min 8 chars, at least 1 uppercase, 1 lowercase, 1 number)
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
} as const;

