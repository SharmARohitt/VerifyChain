import { StacksTestnet } from '@stacks/network';
import { 
  callReadOnlyFunction,
  makeContractCall,
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
  stringAsciiCV,
  bufferCV,
  uintCV,
  listCV,
  someCV,
  noneCV
} from '@stacks/transactions';

const network = new StacksTestnet();
const contractAddress = 'STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72';

export class BlockchainService {
  // Identity Registry Functions
  static async createIdentity(identityHash: string, metadataUri?: string, senderKey?: string) {
    const functionArgs = [
      bufferCV(Buffer.from(identityHash, 'hex')),
      metadataUri ? someCV(stringAsciiCV(metadataUri)) : noneCV()
    ];

    if (senderKey) {
      const txOptions = {
        contractAddress,
        contractName: 'identity-registry',
        functionName: 'create-identity',
        functionArgs,
        senderKey,
        network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow
      };

      const transaction = await makeContractCall(txOptions);
      return await broadcastTransaction(transaction, network);
    }

    // For wallet-based transactions, return the transaction options
    return {
      contractAddress,
      contractName: 'identity-registry',
      functionName: 'create-identity',
      functionArgs,
      network
    };
  }

  static async getIdentity(did: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'identity-registry',
        functionName: 'get-identity',
        functionArgs: [stringAsciiCV(did)],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting identity:', error);
      return null;
    }
  }

  static async getUserDid(userAddress: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'identity-registry',
        functionName: 'get-user-did',
        functionArgs: [stringAsciiCV(userAddress)],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting user DID:', error);
      return null;
    }
  }

  static async getIdentityCount() {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'identity-registry',
        functionName: 'get-identity-count',
        functionArgs: [],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting identity count:', error);
      return null;
    }
  }

  // Credential Functions
  static async getCredential(credentialId: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'credential-issuer',
        functionName: 'get-credential',
        functionArgs: [stringAsciiCV(credentialId)],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting credential:', error);
      return null;
    }
  }

  static async getUserCredential(userDid: string, credentialType: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'credential-issuer',
        functionName: 'get-user-credential',
        functionArgs: [
          stringAsciiCV(userDid),
          stringAsciiCV(credentialType)
        ],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting user credential:', error);
      return null;
    }
  }

  static async getCredentialCount() {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'credential-issuer',
        functionName: 'get-credential-count',
        functionArgs: [],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting credential count:', error);
      return null;
    }
  }

  // Verification Request Functions
  static async createVerificationRequest(
    subjectDid: string,
    requestedCredentials: string[],
    purpose: string,
    callbackUrl?: string,
    expiryBlocks?: number
  ) {
    const functionArgs = [
      stringAsciiCV(subjectDid),
      listCV(requestedCredentials.map(cred => stringAsciiCV(cred))),
      stringAsciiCV(purpose),
      callbackUrl ? someCV(stringAsciiCV(callbackUrl)) : noneCV(),
      expiryBlocks ? someCV(uintCV(expiryBlocks)) : noneCV()
    ];

    return {
      contractAddress,
      contractName: 'verification-request',
      functionName: 'create-verification-request',
      functionArgs,
      network
    };
  }

  static async getVerificationRequest(requestId: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'verification-request',
        functionName: 'get-request',
        functionArgs: [stringAsciiCV(requestId)],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting verification request:', error);
      return null;
    }
  }

  static async getUserPendingRequests(userDid: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'verification-request',
        functionName: 'get-user-pending-requests',
        functionArgs: [stringAsciiCV(userDid)],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting user pending requests:', error);
      return null;
    }
  }

  // Issuer Functions
  static async getIssuer(issuerDid: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'credential-issuer',
        functionName: 'get-issuer',
        functionArgs: [stringAsciiCV(issuerDid)],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting issuer:', error);
      return null;
    }
  }

  static async getIssuerCount() {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'credential-issuer',
        functionName: 'get-issuer-count',
        functionArgs: [],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting issuer count:', error);
      return null;
    }
  }

  // Reputation Functions
  static async getIssuerReputation(issuerDid: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'reputation-oracle',
        functionName: 'get-issuer-reputation',
        functionArgs: [stringAsciiCV(issuerDid)],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting issuer reputation:', error);
      return null;
    }
  }

  static async getIssuerScore(issuerDid: string) {
    try {
      const result = await callReadOnlyFunction({
        contractAddress,
        contractName: 'reputation-oracle',
        functionName: 'get-issuer-score',
        functionArgs: [stringAsciiCV(issuerDid)],
        network,
        senderAddress: contractAddress
      });
      return result;
    } catch (error) {
      console.error('Error getting issuer score:', error);
      return null;
    }
  }

  // Utility Functions
  static async getTransactionStatus(txId: string) {
    try {
      const response = await fetch(`https://api.testnet.hiro.so/extended/v1/tx/${txId}`);
      return await response.json();
    } catch (error) {
      console.error('Error getting transaction status:', error);
      return null;
    }
  }

  static async getAccountInfo(address: string) {
    try {
      const response = await fetch(`https://api.testnet.hiro.so/v2/accounts/${address}`);
      return await response.json();
    } catch (error) {
      console.error('Error getting account info:', error);
      return null;
    }
  }
}