import { create } from 'zustand';
import { BlockchainService } from '../services/blockchain';

interface Credential {
  id: string;
  type: string;
  issuer: string;
  issuerName: string;
  status: 'active' | 'pending' | 'expired' | 'revoked';
  issuedAt: string;
  expiresAt?: string;
  verificationLevel: 'basic' | 'verified' | 'premium';
  onChain: boolean;
  transactionId?: string;
}

interface VerificationRequest {
  id: string;
  requester: string;
  requesterName: string;
  requestedCredentials: string[];
  purpose: string;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  createdAt: string;
  expiresAt: string;
  onChain: boolean;
  transactionId?: string;
}

interface Identity {
  did: string;
  address: string;
  status: 'active' | 'pending' | 'suspended';
  createdAt: string;
  onChain: boolean;
  transactionId?: string;
}

interface VerifyChainState {
  // State
  identity: Identity | null;
  credentials: Credential[];
  verificationRequests: VerificationRequest[];
  loading: boolean;
  error: string | null;
  
  // Blockchain stats
  totalIdentities: number;
  totalCredentials: number;
  totalVerifications: number;
  
  // Actions
  setIdentity: (identity: Identity | null) => void;
  addCredential: (credential: Credential) => void;
  updateCredential: (id: string, updates: Partial<Credential>) => void;
  addVerificationRequest: (request: VerificationRequest) => void;
  updateVerificationRequest: (id: string, updates: Partial<VerificationRequest>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Blockchain actions
  createIdentityOnChain: (identityHash: string, metadataUri?: string) => Promise<void>;
  loadUserData: (userAddress: string) => Promise<void>;
  refreshBlockchainStats: () => Promise<void>;
  
  // Mock data initialization
  initializeMockData: () => void;
}

// Mock data for demonstration
const mockCredentials: Credential[] = [
  {
    id: 'cred-1',
    type: 'identity',
    issuer: 'did:stacks:gov-id',
    issuerName: 'Government ID Authority',
    status: 'active',
    issuedAt: '2024-01-15T10:30:00Z',
    expiresAt: '2025-01-15T10:30:00Z',
    verificationLevel: 'verified',
    onChain: true,
    transactionId: '0x1234567890abcdef'
  },
  {
    id: 'cred-2',
    type: 'education',
    issuer: 'did:stacks:edu-board',
    issuerName: 'Education Verification Board',
    status: 'active',
    issuedAt: '2024-02-20T14:15:00Z',
    verificationLevel: 'verified',
    onChain: true,
    transactionId: '0xabcdef1234567890'
  },
  {
    id: 'cred-3',
    type: 'employment',
    issuer: 'did:stacks:employer-net',
    issuerName: 'Employer Network',
    status: 'pending',
    issuedAt: '2024-03-10T09:45:00Z',
    verificationLevel: 'basic',
    onChain: false
  }
];

const mockVerificationRequests: VerificationRequest[] = [
  {
    id: 'req-1',
    requester: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
    requesterName: 'DeFi Protocol',
    requestedCredentials: ['identity', 'age'],
    purpose: 'KYC verification for lending platform',
    status: 'pending',
    createdAt: '2024-03-15T16:20:00Z',
    expiresAt: '2024-03-16T16:20:00Z',
    onChain: true,
    transactionId: '0xdef1234567890abc'
  },
  {
    id: 'req-2',
    requester: 'ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG',
    requesterName: 'NFT Marketplace',
    requestedCredentials: ['identity'],
    purpose: 'Account verification for premium features',
    status: 'approved',
    createdAt: '2024-03-14T11:10:00Z',
    expiresAt: '2024-03-15T11:10:00Z',
    onChain: true,
    transactionId: '0x567890abcdef1234'
  }
];

export const useVerifyChainStore = create<VerifyChainState>((set, get) => ({
  // Initial state
  identity: null,
  credentials: [],
  verificationRequests: [],
  loading: false,
  error: null,
  totalIdentities: 0,
  totalCredentials: 0,
  totalVerifications: 0,

  // Actions
  setIdentity: (identity) => set({ identity }),
  
  addCredential: (credential) => set((state) => ({
    credentials: [...state.credentials, credential]
  })),
  
  updateCredential: (id, updates) => set((state) => ({
    credentials: state.credentials.map(cred => 
      cred.id === id ? { ...cred, ...updates } : cred
    )
  })),
  
  addVerificationRequest: (request) => set((state) => ({
    verificationRequests: [...state.verificationRequests, request]
  })),
  
  updateVerificationRequest: (id, updates) => set((state) => ({
    verificationRequests: state.verificationRequests.map(req => 
      req.id === id ? { ...req, ...updates } : req
    )
  })),
  
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Blockchain actions
  createIdentityOnChain: async (identityHash: string, metadataUri?: string) => {
    set({ loading: true, error: null });
    
    try {
      // This would integrate with wallet for actual transaction
      const txOptions = await BlockchainService.createIdentity(identityHash, metadataUri);
      
      // For now, simulate successful creation
      const newIdentity: Identity = {
        did: `did:stacks:user-${Date.now()}`,
        address: 'STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72', // User's address
        status: 'pending',
        createdAt: new Date().toISOString(),
        onChain: true,
        transactionId: `0x${Math.random().toString(16).substring(2, 18)}`
      };
      
      set({ identity: newIdentity, loading: false });
      
      // Add a credential for the new identity
      const identityCredential: Credential = {
        id: `cred-identity-${Date.now()}`,
        type: 'identity',
        issuer: 'did:stacks:self',
        issuerName: 'Self-Sovereign Identity',
        status: 'active',
        issuedAt: new Date().toISOString(),
        verificationLevel: 'basic',
        onChain: true,
        transactionId: newIdentity.transactionId
      };
      
      get().addCredential(identityCredential);
      
    } catch (error) {
      console.error('Error creating identity:', error);
      set({ error: 'Failed to create identity on blockchain', loading: false });
    }
  },

  loadUserData: async (userAddress: string) => {
    set({ loading: true, error: null });
    
    try {
      // Try to get user's DID from blockchain
      const userDidResult = await BlockchainService.getUserDid(userAddress);
      
      if (userDidResult && userDidResult.value) {
        // User has an identity on chain
        const did = userDidResult.value.data;
        const identity: Identity = {
          did,
          address: userAddress,
          status: 'active',
          createdAt: new Date().toISOString(),
          onChain: true
        };
        set({ identity });
      }
      
      // Load mock data for demonstration
      get().initializeMockData();
      
      set({ loading: false });
    } catch (error) {
      console.error('Error loading user data:', error);
      // Still load mock data even if blockchain call fails
      get().initializeMockData();
      set({ loading: false });
    }
  },

  refreshBlockchainStats: async () => {
    try {
      const [identityCount, credentialCount] = await Promise.all([
        BlockchainService.getIdentityCount(),
        BlockchainService.getCredentialCount()
      ]);

      set({
        totalIdentities: identityCount?.value ? parseInt(identityCount.value.data) : 156,
        totalCredentials: credentialCount?.value ? parseInt(credentialCount.value.data) : 1247,
        totalVerifications: 892 // Mock data for now
      });
    } catch (error) {
      console.error('Error refreshing blockchain stats:', error);
      // Use mock data if blockchain calls fail
      set({
        totalIdentities: 156,
        totalCredentials: 1247,
        totalVerifications: 892
      });
    }
  },

  initializeMockData: () => {
    set({
      credentials: mockCredentials,
      verificationRequests: mockVerificationRequests
    });
  }
}));