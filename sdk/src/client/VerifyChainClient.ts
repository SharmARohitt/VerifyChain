import {
  SDKConfig,
  Identity,
  Credential,
  VerificationRequest,
  VerificationResult,
  VerificationOptions,
  IssuerInfo,
  AccessGrant,
  VerificationEvent,
  CredentialEvent,
  EventCallback,
  PaginationOptions,
  PaginatedResponse,
  VerifyChainError,
  NetworkError,
  ValidationError,
  CredentialType
} from '../types';

export class VerifyChainClient {
  private config: SDKConfig;
  private eventListeners: Map<string, EventCallback<any>[]> = new Map();

  constructor(config: SDKConfig) {
    this.config = {
      stacksNetwork: 'testnet',
      ...config
    };
    
    this.validateConfig();
  }

  private validateConfig(): void {
    if (!this.config.apiUrl) {
      throw new ValidationError('API URL is required');
    }
    
    if (!['mainnet', 'testnet'].includes(this.config.stacksNetwork)) {
      throw new ValidationError('Invalid Stacks network. Must be "mainnet" or "testnet"');
    }
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.config.apiUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>
    };

    if (this.config.apiKey) {
      headers['Authorization'] = `Bearer ${this.config.apiKey}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new NetworkError(
          errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          response.status
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof VerifyChainError) {
        throw error;
      }
      throw new NetworkError(`Network request failed: ${error.message}`);
    }
  }

  // Identity Management
  async createIdentity(identityHash: string, metadataUri?: string): Promise<Identity> {
    return this.makeRequest<Identity>('/api/identity/create', {
      method: 'POST',
      body: JSON.stringify({
        identityHash,
        metadataUri
      })
    });
  }

  async getIdentity(did: string): Promise<Identity> {
    return this.makeRequest<Identity>(`/api/identity/${did}`);
  }

  async updateIdentity(did: string, identityHash: string): Promise<boolean> {
    const result = await this.makeRequest<{ success: boolean }>(`/api/identity/${did}`, {
      method: 'PUT',
      body: JSON.stringify({ identityHash })
    });
    return result.success;
  }

  // Credential Management
  async getCredential(credentialId: string): Promise<Credential> {
    return this.makeRequest<Credential>(`/api/credentials/${credentialId}`);
  }

  async getUserCredentials(
    userDid: string,
    options?: PaginationOptions
  ): Promise<PaginatedResponse<Credential>> {
    const params = new URLSearchParams();
    if (options?.page) params.append('page', options.page.toString());
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.sortBy) params.append('sortBy', options.sortBy);
    if (options?.sortOrder) params.append('sortOrder', options.sortOrder);

    const query = params.toString() ? `?${params.toString()}` : '';
    return this.makeRequest<PaginatedResponse<Credential>>(
      `/api/credentials/user/${userDid}${query}`
    );
  }

  async verifyCredential(credentialId: string): Promise<VerificationResult> {
    return this.makeRequest<VerificationResult>(`/api/credentials/${credentialId}/verify`);
  }

  // Verification Requests
  async createVerificationRequest(
    subjectDid: string,
    options: VerificationOptions
  ): Promise<VerificationRequest> {
    this.validateVerificationOptions(options);
    
    return this.makeRequest<VerificationRequest>('/api/verification/request', {
      method: 'POST',
      body: JSON.stringify({
        subjectDid,
        ...options
      })
    });
  }

  async getVerificationRequest(requestId: string): Promise<VerificationRequest> {
    return this.makeRequest<VerificationRequest>(`/api/verification/request/${requestId}`);
  }

  async approveVerificationRequest(
    requestId: string,
    responseData: string
  ): Promise<boolean> {
    const result = await this.makeRequest<{ success: boolean }>(
      `/api/verification/request/${requestId}/approve`,
      {
        method: 'POST',
        body: JSON.stringify({ responseData })
      }
    );
    return result.success;
  }

  async denyVerificationRequest(requestId: string): Promise<boolean> {
    const result = await this.makeRequest<{ success: boolean }>(
      `/api/verification/request/${requestId}/deny`,
      {
        method: 'POST'
      }
    );
    return result.success;
  }

  async getUserVerificationRequests(
    userDid: string,
    status?: 'pending' | 'approved' | 'denied' | 'expired'
  ): Promise<VerificationRequest[]> {
    const params = status ? `?status=${status}` : '';
    return this.makeRequest<VerificationRequest[]>(
      `/api/verification/user/${userDid}/requests${params}`
    );
  }

  // Issuer Management
  async getIssuer(issuerDid: string): Promise<IssuerInfo> {
    return this.makeRequest<IssuerInfo>(`/api/issuer/${issuerDid}`);
  }

  async getIssuers(options?: PaginationOptions): Promise<PaginatedResponse<IssuerInfo>> {
    const params = new URLSearchParams();
    if (options?.page) params.append('page', options.page.toString());
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.sortBy) params.append('sortBy', options.sortBy);
    if (options?.sortOrder) params.append('sortOrder', options.sortOrder);

    const query = params.toString() ? `?${params.toString()}` : '';
    return this.makeRequest<PaginatedResponse<IssuerInfo>>(`/api/issuer${query}`);
  }

  async rateIssuer(
    issuerDid: string,
    rating: number,
    comment?: string
  ): Promise<boolean> {
    if (rating < 1 || rating > 5) {
      throw new ValidationError('Rating must be between 1 and 5');
    }

    const result = await this.makeRequest<{ success: boolean }>(
      `/api/issuer/${issuerDid}/rate`,
      {
        method: 'POST',
        body: JSON.stringify({ rating, comment })
      }
    );
    return result.success;
  }

  // Access Control
  async grantAccess(
    grantorDid: string,
    grantee: string,
    credentialTypes: CredentialType[],
    durationHours: number,
    purpose: string,
    conditions?: string
  ): Promise<AccessGrant> {
    return this.makeRequest<AccessGrant>('/api/access/grant', {
      method: 'POST',
      body: JSON.stringify({
        grantorDid,
        grantee,
        credentialTypes,
        durationHours,
        purpose,
        conditions
      })
    });
  }

  async revokeAccess(grantId: string): Promise<boolean> {
    const result = await this.makeRequest<{ success: boolean }>(
      `/api/access/grant/${grantId}/revoke`,
      {
        method: 'POST'
      }
    );
    return result.success;
  }

  async checkPermission(
    grantId: string,
    grantee: string,
    credentialType: CredentialType
  ): Promise<boolean> {
    const result = await this.makeRequest<{ hasPermission: boolean }>(
      `/api/access/check`,
      {
        method: 'POST',
        body: JSON.stringify({
          grantId,
          grantee,
          credentialType
        })
      }
    );
    return result.hasPermission;
  }

  // Zero-Knowledge Proofs
  async generateZKProof(
    credentialId: string,
    proofType: 'age' | 'income' | 'nationality',
    threshold?: number
  ): Promise<string> {
    const result = await this.makeRequest<{ proof: string }>(
      '/api/zkproof/generate',
      {
        method: 'POST',
        body: JSON.stringify({
          credentialId,
          proofType,
          threshold
        })
      }
    );
    return result.proof;
  }

  async verifyZKProof(
    proof: string,
    publicSignals: string[],
    verificationKey: string
  ): Promise<boolean> {
    const result = await this.makeRequest<{ valid: boolean }>(
      '/api/zkproof/verify',
      {
        method: 'POST',
        body: JSON.stringify({
          proof,
          publicSignals,
          verificationKey
        })
      }
    );
    return result.valid;
  }

  // Event Management
  addEventListener<T>(event: string, callback: EventCallback<T>): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  removeEventListener<T>(event: string, callback: EventCallback<T>): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emitEvent<T>(event: string, data: T): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  // Utility Methods
  private validateVerificationOptions(options: VerificationOptions): void {
    if (!options.requiredCredentials || options.requiredCredentials.length === 0) {
      throw new ValidationError('At least one credential type is required');
    }

    if (!options.purpose || options.purpose.trim().length === 0) {
      throw new ValidationError('Purpose is required');
    }

    if (options.expiryMinutes && options.expiryMinutes < 1) {
      throw new ValidationError('Expiry minutes must be at least 1');
    }
  }

  // Widget Integration
  async createWidget(
    containerId: string,
    verificationOptions: VerificationOptions
  ): Promise<void> {
    // This would be implemented to create an embeddable widget
    // For now, we'll throw an error indicating it's not implemented
    throw new Error('Widget creation not implemented in this version');
  }

  // Configuration
  updateConfig(newConfig: Partial<SDKConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.validateConfig();
  }

  getConfig(): SDKConfig {
    return { ...this.config };
  }
}