// Core Types for VerifyChain SDK

export interface SDKConfig {
  apiUrl: string;
  stacksNetwork: 'mainnet' | 'testnet';
  contractAddress?: string;
  apiKey?: string;
}

export interface Identity {
  did: string;
  address: string;
  status: 'active' | 'suspended' | 'revoked';
  createdAt: number;
  updatedAt: number;
  metadataUri?: string;
}

export interface Credential {
  id: string;
  issuerDid: string;
  subjectDid: string;
  type: CredentialType;
  hash: string;
  signature: string;
  issuedAt: number;
  expiresAt?: number;
  status: 'active' | 'revoked';
  metadataUri?: string;
}

export type CredentialType = 
  | 'identity'
  | 'age'
  | 'nationality'
  | 'education'
  | 'employment'
  | 'income'
  | 'address'
  | 'kyc'
  | 'custom';

export interface VerificationRequest {
  id: string;
  requester: string;
  subjectDid: string;
  requestedCredentials: CredentialType[];
  purpose: string;
  callbackUrl?: string;
  createdAt: number;
  expiresAt: number;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  responseData?: string;
}

export interface VerificationResult {
  success: boolean;
  requestId: string;
  verifiedCredentials: VerifiedCredential[];
  proofs?: ZKProof[];
  timestamp: number;
}

export interface VerifiedCredential {
  type: CredentialType;
  verified: boolean;
  issuer: string;
  issuedAt: number;
  expiresAt?: number;
  attributes?: Record<string, any>;
}

export interface ZKProof {
  type: 'age' | 'income' | 'nationality' | 'custom';
  proof: string;
  publicSignals: string[];
  verificationKey: string;
}

export interface VerificationOptions {
  requiredCredentials: CredentialType[];
  purpose: string;
  expiryMinutes?: number;
  callbackUrl?: string;
  zkProofs?: boolean;
  selectiveDisclosure?: string[];
}

export interface IssuerInfo {
  did: string;
  name: string;
  description: string;
  website?: string;
  publicKey: string;
  reputationScore: number;
  totalIssued: number;
  totalRevoked: number;
  status: 'active' | 'suspended';
}

export interface AccessGrant {
  id: string;
  grantorDid: string;
  grantee: string;
  credentialTypes: CredentialType[];
  grantedAt: number;
  expiresAt: number;
  status: 'active' | 'revoked' | 'expired';
  purpose: string;
  conditions?: string;
}

// Event types for SDK callbacks
export interface VerificationEvent {
  type: 'request_created' | 'request_approved' | 'request_denied' | 'request_expired';
  requestId: string;
  timestamp: number;
  data?: any;
}

export interface CredentialEvent {
  type: 'credential_issued' | 'credential_revoked' | 'credential_verified';
  credentialId: string;
  timestamp: number;
  data?: any;
}

// SDK Error types
export class VerifyChainError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'VerifyChainError';
  }
}

export class NetworkError extends VerifyChainError {
  constructor(message: string, statusCode?: number) {
    super(message, 'NETWORK_ERROR', statusCode);
  }
}

export class ValidationError extends VerifyChainError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 400);
  }
}

export class AuthenticationError extends VerifyChainError {
  constructor(message: string = 'Authentication required') {
    super(message, 'AUTH_ERROR', 401);
  }
}

export class AuthorizationError extends VerifyChainError {
  constructor(message: string = 'Not authorized') {
    super(message, 'AUTHORIZATION_ERROR', 403);
  }
}

// Utility types
export type EventCallback<T> = (event: T) => void;

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Widget configuration
export interface WidgetConfig {
  theme?: 'light' | 'dark' | 'auto';
  size?: 'small' | 'medium' | 'large';
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
  showLogo?: boolean;
  customStyles?: Record<string, string>;
  onSuccess?: (result: VerificationResult) => void;
  onError?: (error: VerifyChainError) => void;
  onCancel?: () => void;
}