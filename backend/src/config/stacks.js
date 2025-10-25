const { StacksTestnet, StacksMainnet } = require('@stacks/network');
const { 
  makeContractCall,
  makeContractDeploy,
  broadcastTransaction,
  AnchorMode,
  PostConditionMode,
  createStacksPrivateKey,
  getAddressFromPrivateKey,
  TransactionVersion
} = require('@stacks/transactions');

class StacksConfig {
  constructor() {
    this.network = process.env.STACKS_NETWORK === 'mainnet' 
      ? new StacksMainnet() 
      : new StacksTestnet();
    
    this.apiUrl = process.env.STACKS_API_URL || 'https://api.testnet.hiro.so';
    this.deployerPrivateKey = process.env.DEPLOYER_PRIVATE_KEY;
    
    // Set default deployer address if private key is not provided
    this.deployerAddress = process.env.DEPLOYER_ADDRESS || 'STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72';
    
    if (this.deployerPrivateKey) {
      try {
        this.deployerAddress = getAddressFromPrivateKey(
          this.deployerPrivateKey,
          this.network.version === TransactionVersion.Mainnet 
            ? TransactionVersion.Mainnet 
            : TransactionVersion.Testnet
        );
      } catch (error) {
        console.warn('Failed to derive address from private key, using default');
      }
    }
    
    // Contract addresses (set after deployment)
    this.contracts = {
      identityRegistry: process.env.IDENTITY_REGISTRY_CONTRACT || `${this.deployerAddress}.identity-registry`,
      credentialIssuer: process.env.CREDENTIAL_ISSUER_CONTRACT || `${this.deployerAddress}.credential-issuer`,
      verificationRequest: process.env.VERIFICATION_REQUEST_CONTRACT || `${this.deployerAddress}.verification-request`,
      accessControl: process.env.ACCESS_CONTROL_CONTRACT || `${this.deployerAddress}.access-control`,
      reputationOracle: process.env.REPUTATION_ORACLE_CONTRACT || `${this.deployerAddress}.reputation-oracle`
    };
  }

  async callReadOnlyFunction(contractAddress, contractName, functionName, functionArgs = []) {
    try {
      const response = await fetch(
        `${this.apiUrl}/v2/contracts/call-read/${contractAddress}/${contractName}/${functionName}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sender: this.deployerAddress,
            arguments: functionArgs
          })
        }
      );
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error calling read-only function:', error);
      throw error;
    }
  }

  async makeContractCall(contractAddress, contractName, functionName, functionArgs, senderKey) {
    try {
      const txOptions = {
        contractAddress,
        contractName,
        functionName,
        functionArgs,
        senderKey,
        network: this.network,
        anchorMode: AnchorMode.Any,
        postConditionMode: PostConditionMode.Allow
      };

      const transaction = await makeContractCall(txOptions);
      const broadcastResponse = await broadcastTransaction(transaction, this.network);
      
      return broadcastResponse;
    } catch (error) {
      console.error('Error making contract call:', error);
      throw error;
    }
  }

  async getTransactionStatus(txId) {
    try {
      const response = await fetch(`${this.apiUrl}/extended/v1/tx/${txId}`);
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting transaction status:', error);
      throw error;
    }
  }

  async getAccountInfo(address) {
    try {
      const response = await fetch(`${this.apiUrl}/v2/accounts/${address}`);
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting account info:', error);
      throw error;
    }
  }

  async getContractInfo(contractAddress, contractName) {
    try {
      const response = await fetch(`${this.apiUrl}/v2/contracts/interface/${contractAddress}/${contractName}`);
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting contract info:', error);
      throw error;
    }
  }
}

module.exports = new StacksConfig();