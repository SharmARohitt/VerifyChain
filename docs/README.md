# VerifyChain Documentation

Welcome to the VerifyChain documentation! This comprehensive guide will help you understand, integrate, and deploy the VerifyChain decentralized identity verification platform.

## 📚 Table of Contents

- [Getting Started](#getting-started)
- [Architecture Overview](#architecture-overview)
- [Smart Contracts](#smart-contracts)
- [API Reference](#api-reference)
- [SDK Integration](#sdk-integration)
- [Security](#security)
- [Deployment](#deployment)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 12+
- Clarinet CLI
- Stacks wallet

### Quick Setup

```bash
# Clone the repository
git clone https://github.com/verifychain/verifychain.git
cd verifychain

# Install dependencies
npm run setup

# Configure environment
cp .env.example .env
# Edit .env with your configuration

# Deploy contracts to testnet
npm run deploy:testnet

# Start development servers
npm run dev
```

## 🏗 Architecture Overview

VerifyChain consists of five main components:

### 1. Smart Contracts (Clarity)
- **Identity Registry**: Manages decentralized identifiers (DIDs)
- **Credential Issuer**: Handles verifiable credential issuance
- **Verification Request**: Manages third-party verification requests
- **Access Control**: Controls credential sharing permissions
- **Reputation Oracle**: Tracks issuer credibility and user history

### 2. Backend API (Node.js)
- RESTful API for dApp integration
- Off-chain data storage with IPFS
- Zero-knowledge proof generation
- Webhook system for real-time notifications

### 3. Frontend dApp (React/Next.js)
- User dashboard for identity management
- 3D visual interface with credential cards
- Mobile-responsive design
- Real-time blockchain updates

### 4. SDK (TypeScript)
- JavaScript/TypeScript SDK for easy integration
- React components and hooks
- Embeddable verification widget

### 5. Documentation
- Comprehensive guides and API reference
- Integration examples
- Security best practices

## 📋 Smart Contracts

### Identity Registry Contract

Manages user identities and DIDs on the Stacks blockchain.

**Key Functions:**
- `create-identity`: Create a new decentralized identity
- `get-identity`: Retrieve identity information
- `update-identity-hash`: Update identity commitment hash
- `revoke-identity`: Revoke an identity

**Example Usage:**
```clarity
;; Create a new identity
(contract-call? .identity-registry create-identity 
  0x1234567890abcdef1234567890abcdef12345678 ;; identity hash
  (some "ipfs://QmHash...")) ;; metadata URI
```

### Credential Issuer Contract

Handles the issuance and management of verifiable credentials.

**Key Functions:**
- `register-issuer`: Register a trusted credential issuer
- `issue-credential`: Issue a new verifiable credential
- `revoke-credential`: Revoke an existing credential
- `verify-credential`: Verify credential validity

**Example Usage:**
```clarity
;; Issue a credential
(contract-call? .credential-issuer issue-credential
  "did:stacks:issuer123" ;; issuer DID
  "did:stacks:user456"   ;; subject DID
  "kyc"                  ;; credential type
  0xabcdef...            ;; credential hash
  0x123456...            ;; signature
  (some u1000000)        ;; expiry block
  (some "ipfs://..."))   ;; metadata URI
```

### Verification Request Contract

Manages verification requests from third-party dApps.

**Key Functions:**
- `create-verification-request`: Create a new verification request
- `approve-request`: Approve a verification request
- `deny-request`: Deny a verification request
- `get-request-status`: Check request status

### Access Control Contract

Controls user permissions for credential sharing.

**Key Functions:**
- `grant-access`: Grant access to specific credentials
- `revoke-access`: Revoke previously granted access
- `check-permission`: Verify access permissions
- `set-access-expiry`: Update access expiration

### Reputation Oracle Contract

Tracks issuer credibility and user verification history.

**Key Functions:**
- `rate-issuer`: Rate an issuer's performance
- `get-issuer-score`: Get issuer reputation score
- `flag-suspicious-activity`: Report suspicious behavior
- `record-verification`: Update verification history

## 🔌 API Reference

### Authentication

All API endpoints require authentication via JWT tokens obtained through Stacks wallet signature verification.

```javascript
// Login with wallet signature
POST /api/auth/login
{
  "message": "VerifyChain Login Challenge...",
  "signature": "0x...",
  "publicKey": "0x..."
}
```

### Identity Management

```javascript
// Create identity
POST /api/identity/create
{
  "identityHash": "0x...",
  "metadataUri": "ipfs://..."
}

// Get identity
GET /api/identity/{did}

// Update identity
PUT /api/identity/{did}
{
  "identityHash": "0x..."
}
```

### Credential Operations

```javascript
// Get credential
GET /api/credentials/{credentialId}

// Get user credentials
GET /api/credentials/user/{userDid}?page=1&limit=10

// Verify credential
GET /api/credentials/{credentialId}/verify
```

### Verification Requests

```javascript
// Create verification request
POST /api/verification/request
{
  "subjectDid": "did:stacks:user123",
  "requiredCredentials": ["kyc", "age"],
  "purpose": "Account verification",
  "expiryMinutes": 60
}

// Approve request
POST /api/verification/request/{requestId}/approve
{
  "responseData": "encrypted_credential_data"
}
```

## 🛠 SDK Integration

### Installation

```bash
npm install @verifychain/sdk
```

### Basic Usage

```javascript
import VerifyChainClient from '@verifychain/sdk';

// Initialize client
const client = new VerifyChainClient({
  apiUrl: 'https://api.verifychain.dev',
  stacksNetwork: 'mainnet'
});

// Create verification request
const request = await client.createVerificationRequest(
  'did:stacks:user123',
  {
    requiredCredentials: ['kyc', 'age'],
    purpose: 'Account verification',
    expiryMinutes: 60
  }
);

console.log('Request ID:', request.id);
```

### React Integration

```jsx
import { useVerifyChain } from '@verifychain/sdk/react';

function VerificationButton() {
  const { createRequest, loading, error } = useVerifyChain();

  const handleVerify = async () => {
    try {
      const result = await createRequest({
        requiredCredentials: ['kyc'],
        purpose: 'Age verification'
      });
      console.log('Verification result:', result);
    } catch (err) {
      console.error('Verification failed:', err);
    }
  };

  return (
    <button onClick={handleVerify} disabled={loading}>
      {loading ? 'Verifying...' : 'Verify with VerifyChain'}
    </button>
  );
}
```

### Embeddable Widget

```html
<!-- Add to your HTML -->
<div id="verifychain-widget"></div>

<script src="https://cdn.verifychain.dev/widget.js"></script>
<script>
  VerifyChainWidget.create('verifychain-widget', {
    requiredCredentials: ['kyc', 'age'],
    purpose: 'Account verification',
    onSuccess: (result) => {
      console.log('Verification successful:', result);
    },
    onError: (error) => {
      console.error('Verification failed:', error);
    }
  });
</script>
```

## 🔐 Security

### Privacy Features

1. **Zero-Knowledge Proofs**: Prove attributes without revealing raw data
2. **Encrypted Storage**: All off-chain data encrypted with user-controlled keys
3. **Selective Disclosure**: Users choose exactly what to share
4. **Minimal On-Chain Data**: Only hashes and commitments stored on blockchain

### Security Best Practices

1. **Key Management**: Use hardware wallets for production deployments
2. **Access Control**: Implement time-bound and purpose-specific permissions
3. **Audit Trail**: All actions logged immutably on blockchain
4. **Regular Updates**: Keep dependencies and contracts updated

### Threat Model

- **Data Breaches**: Encrypted storage prevents data exposure
- **Identity Theft**: Cryptographic proofs prevent impersonation
- **Correlation Attacks**: Zero-knowledge proofs maintain privacy
- **Centralization Risks**: Decentralized architecture eliminates single points of failure

## 🚀 Deployment

### Testnet Deployment

```bash
# Deploy to Stacks testnet
npm run deploy:testnet

# Verify deployment
clarinet console --testnet
```

### Mainnet Deployment

```bash
# Security audit first!
npm run security:audit

# Deploy to mainnet
npm run deploy:mainnet

# Monitor deployment
npm run monitor:deployment
```

### Environment Configuration

```bash
# Production environment variables
STACKS_NETWORK=mainnet
DATABASE_URL=postgresql://...
JWT_SECRET=secure_random_string
IPFS_PROJECT_ID=your_project_id
```

### Monitoring and Maintenance

1. **Health Checks**: Automated monitoring of all services
2. **Error Tracking**: Comprehensive error logging and alerting
3. **Performance Monitoring**: Real-time performance metrics
4. **Backup Strategy**: Regular database and key backups

## 📞 Support

- **Documentation**: [docs.verifychain.dev](https://docs.verifychain.dev)
- **GitHub Issues**: [github.com/verifychain/verifychain/issues](https://github.com/verifychain/verifychain/issues)
- **Discord**: [discord.gg/verifychain](https://discord.gg/verifychain)
- **Email**: support@verifychain.dev

## 📄 License

MIT License - see [LICENSE](../LICENSE) file for details.

---

Built with ❤️ by the VerifyChain team