// VerifyChain SDK - Main Entry Point
export * from './client/VerifyChainClient';
export * from './types';
export * from './utils';
export * from './components';
export * from './hooks';

// Re-export commonly used types
export type {
  VerificationRequest,
  Credential,
  Identity,
  VerificationResult,
  SDKConfig,
  CredentialType
} from './types';

// Default export for convenience
export { VerifyChainClient as default } from './client/VerifyChainClient';