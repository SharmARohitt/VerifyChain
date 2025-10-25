// Utility functions for VerifyChain SDK

import { CredentialType, VerifyChainError, ValidationError } from '../types';

/**
 * Validates a DID format
 */
export function validateDID(did: string): boolean {
  const didRegex = /^did:stacks:[a-zA-Z0-9]+$/;
  return didRegex.test(did);
}

/**
 * Validates credential type
 */
export function validateCredentialType(type: string): type is CredentialType {
  const validTypes: CredentialType[] = [
    'identity', 'age', 'nationality', 'education', 
    'employment', 'income', 'address', 'kyc', 'custom'
  ];
  return validTypes.includes(type as CredentialType);
}

/**
 * Formats a Stacks address for display
 */
export function formatAddress(address: string, length: number = 8): string {
  if (!address || address.length < length * 2) {
    return address;
  }
  return `${address.slice(0, length)}...${address.slice(-length)}`;
}

/**
 * Validates email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates URL format
 */
export function validateURL(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates a random nonce
 */
export function generateNonce(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

/**
 * Formats timestamp to human readable date
 */
export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

/**
 * Calculates time remaining until expiry
 */
export function getTimeRemaining(expiryTimestamp: number): string {
  const now = Date.now();
  const remaining = expiryTimestamp - now;
  
  if (remaining <= 0) {
    return 'Expired';
  }
  
  const minutes = Math.floor(remaining / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} remaining`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} remaining`;
  } else {
    return `${minutes} minute${minutes > 1 ? 's' : ''} remaining`;
  }
}

/**
 * Debounce function for API calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Retry function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxAttempts) {
        break;
      }
      
      const delay = baseDelay * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw new VerifyChainError(
    `Failed after ${maxAttempts} attempts: ${lastError.message}`,
    'RETRY_FAILED'
  );
}

/**
 * Validates verification options
 */
export function validateVerificationOptions(options: any): void {
  if (!options.requiredCredentials || !Array.isArray(options.requiredCredentials)) {
    throw new ValidationError('requiredCredentials must be a non-empty array');
  }
  
  if (options.requiredCredentials.length === 0) {
    throw new ValidationError('At least one credential type is required');
  }
  
  for (const credType of options.requiredCredentials) {
    if (!validateCredentialType(credType)) {
      throw new ValidationError(`Invalid credential type: ${credType}`);
    }
  }
  
  if (!options.purpose || typeof options.purpose !== 'string' || options.purpose.trim().length === 0) {
    throw new ValidationError('Purpose is required and must be a non-empty string');
  }
  
  if (options.expiryMinutes !== undefined) {
    if (typeof options.expiryMinutes !== 'number' || options.expiryMinutes < 1) {
      throw new ValidationError('expiryMinutes must be a positive number');
    }
  }
  
  if (options.callbackUrl && !validateURL(options.callbackUrl)) {
    throw new ValidationError('Invalid callback URL format');
  }
}

/**
 * Sanitizes user input
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

/**
 * Checks if a credential is expired
 */
export function isCredentialExpired(expiresAt?: number): boolean {
  if (!expiresAt) {
    return false; // No expiry means never expires
  }
  return Date.now() > expiresAt;
}

/**
 * Generates a credential ID
 */
export function generateCredentialId(): string {
  return `cred_${Date.now()}_${generateNonce()}`;
}

/**
 * Generates a verification request ID
 */
export function generateRequestId(): string {
  return `req_${Date.now()}_${generateNonce()}`;
}

/**
 * Converts blocks to approximate time
 */
export function blocksToTime(blocks: number, blockTime: number = 600): number {
  return blocks * blockTime * 1000; // Convert to milliseconds
}

/**
 * Converts time to approximate blocks
 */
export function timeToBlocks(milliseconds: number, blockTime: number = 600): number {
  return Math.ceil(milliseconds / (blockTime * 1000));
}

/**
 * Deep clone an object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Merge objects deeply
 */
export function deepMerge<T extends Record<string, any>>(target: T, source: Partial<T>): T {
  const result = { ...target };
  
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else {
      result[key] = source[key] as T[Extract<keyof T, string>];
    }
  }
  
  return result;
}