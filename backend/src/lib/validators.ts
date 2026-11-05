/**
 * SHEK'sLMS Field-Level Validators & Normalizers
 * Enforces strict validation for Indian Mobile Numbers, Email, and Passwords.
 */

export interface ValidationResult<T = string> {
  valid: boolean;
  value?: T;
  error?: string;
  errors?: string[];
}

/**
 * Validates and normalizes Indian mobile phone numbers.
 * Supports:
 * - 10-digit numbers starting with 6, 7, 8, 9 (e.g., 9876543210)
 * - Numbers with country code +91 (e.g., +91 9876543210, +91-9876543210, +919876543210)
 * - Numbers with trunk prefix 0 (e.g., 09876543210)
 * Rejects:
 * - Alphabetic or special characters in the numeric portion
 * - Incorrect lengths (< 10 or > 10 digits after prefix removal)
 * - Numbers not starting with 6, 7, 8, 9
 */
export function validateAndNormalizeIndianPhone(phoneInput: unknown): ValidationResult<string> {
  if (typeof phoneInput !== 'string') {
    return { valid: false, error: 'Mobile number is required and must be text.' };
  }

  const raw = phoneInput.trim();
  if (!raw) {
    return { valid: false, error: 'Mobile number cannot be empty.' };
  }

  // Reject alphabetic characters immediately
  if (/[a-zA-Z]/.test(raw)) {
    return {
      valid: false,
      error: 'Invalid mobile number: contains alphabetic characters. Only digits are allowed.',
    };
  }

  // Remove common format separators: spaces, hyphens, parentheses, dots
  let cleaned = raw.replace(/[\s\-\(\)\.]/g, '');

  // Handle +91 or 91 country code prefix
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    // Leading zero trunk prefix
    cleaned = cleaned.slice(1);
  }

  // Check remaining string consists strictly of 10 digits
  if (!/^\d+$/.test(cleaned)) {
    return {
      valid: false,
      error: 'Invalid mobile number: must contain only digits.',
    };
  }

  if (cleaned.length !== 10) {
    return {
      valid: false,
      error: `Invalid mobile number length: expected 10 digits, found ${cleaned.length}.`,
    };
  }

  // Indian mobile numbers must start with 6, 7, 8, or 9
  const firstDigit = cleaned[0];
  if (!['6', '7', '8', '9'].includes(firstDigit)) {
    return {
      valid: false,
      error: 'Invalid Indian mobile number: must begin with 6, 7, 8, or 9.',
    };
  }

  // Normalize format: +919876543210 (or standard 10-digit 9876543210)
  return {
    valid: true,
    value: cleaned, // Store standard 10-digit normalized number
  };
}

/**
 * Validates email syntax strictly.
 */
export function validateEmail(emailInput: unknown): ValidationResult<string> {
  if (typeof emailInput !== 'string') {
    return { valid: false, error: 'Email address is required.' };
  }

  const trimmed = emailInput.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: 'Email address cannot be empty.' };
  }

  // RFC 5322 compliant regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  if (!emailRegex.test(trimmed)) {
    return {
      valid: false,
      error: 'Invalid email format. Please enter a valid address (e.g., student@example.com).',
    };
  }

  // Domain checks
  const parts = trimmed.split('@');
  if (parts.length !== 2 || !parts[1].includes('.')) {
    return { valid: false, error: 'Invalid email domain.' };
  }

  const tld = parts[1].split('.').pop();
  if (!tld || tld.length < 2) {
    return { valid: false, error: 'Email domain has invalid top-level domain.' };
  }

  return { valid: true, value: trimmed };
}

/**
 * Validates password strength:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one numeric digit
 * - At least one special character
 */
export function validatePassword(passwordInput: unknown): ValidationResult<string> {
  if (typeof passwordInput !== 'string') {
    return { valid: false, error: 'Password is required.', errors: ['Password must be a string'] };
  }

  const errors: string[] = [];

  if (passwordInput.length < 8) {
    errors.push('Must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(passwordInput)) {
    errors.push('Must contain at least one uppercase letter (A-Z)');
  }
  if (!/[a-z]/.test(passwordInput)) {
    errors.push('Must contain at least one lowercase letter (a-z)');
  }
  if (!/[0-9]/.test(passwordInput)) {
    errors.push('Must contain at least one number (0-9)');
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(passwordInput)) {
    errors.push('Must contain at least one special character (!@#$%^&*)');
  }

  if (errors.length > 0) {
    return {
      valid: false,
      error: errors[0],
      errors,
    };
  }

  return { valid: true, value: passwordInput };
}
