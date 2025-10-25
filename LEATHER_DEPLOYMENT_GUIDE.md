# 🚀 VerifyChain Smart Contract Deployment with Leather Wallet

## 📋 Pre-Deployment Checklist

### ✅ Requirements Met:
- **Wallet Address**: `STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72`
- **Network**: Stacks Testnet4
- **Contracts**: 5 contracts ready for deployment
- **Files**: All contract files generated in `deployment-contracts/` folder

### 💰 Check Your STX Balance
1. Visit: https://explorer.stacks.co/address/STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72?chain=testnet
2. Ensure you have at least **0.5 STX** for deployment fees
3. If you need testnet STX, visit: https://explorer.stacks.co/sandbox/faucet?chain=testnet

---

## 🎯 DEPLOYMENT METHOD 1: Browser-Based (Recommended)

### Step 1: Open Stacks Explorer Deploy Tool
1. Go to: https://explorer.stacks.co/sandbox/deploy?chain=testnet
2. Connect your **Leather wallet**
3. Ensure you're on **Testnet** network

### Step 2: Deploy Contracts in Order

#### 🔹 Contract 1: Identity Registry
```
Contract Name: identity-registry
```
**Copy this code from**: `deployment-contracts/identity-registry.clar`

**Expected Address**: `STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.identity-registry`

#### 🔹 Contract 2: Credential Issuer  
```
Contract Name: credential-issuer
```
**Copy this code from**: `deployment-contracts/credential-issuer.clar`

**Expected Address**: `STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.credential-issuer`

#### 🔹 Contract 3: Verification Request
```
Contract Name: verification-request
```
**Copy this code from**: `deployment-contracts/verification-request.clar`

**Expected Address**: `STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.verification-request`

#### 🔹 Contract 4: Access Control
```
Contract Name: access-control
```
**Copy this code from**: `deployment-contracts/access-control.clar`

**Expected Address**: `STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.access-control`

#### 🔹 Contract 5: Reputation Oracle
```
Contract Name: reputation-oracle
```
**Copy this code from**: `deployment-contracts/reputation-oracle.clar`

**Expected Address**: `STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.reputation-oracle`

### Step 3: For Each Contract:
1. **Paste the contract code** in the code editor
2. **Enter the contract name** (exactly as shown above)
3. **Click "Deploy Contract"**
4. **Confirm transaction** in your Leather wallet
5. **Wait for confirmation** (usually 1-2 minutes)
6. **Copy the transaction ID** for your records

---

## 🎯 DEPLOYMENT METHOD 2: Clarinet CLI (Advanced)

### Prerequisites:
```bash
# Install Clarinet CLI
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
cargo install clarinet-cli
```

### Deploy with Clarinet:
```bash
# Check contracts
clarinet check

# Deploy to testnet
clarinet deployments apply --testnet
```

---

## 📊 Deployment Tracking Sheet

| Contract | Status | Transaction ID | Contract Address | Block Height |
|----------|--------|----------------|------------------|--------------|
| identity-registry | ⏳ Pending | | STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.identity-registry | |
| credential-issuer | ⏳ Pending | | STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.credential-issuer | |
| verification-request | ⏳ Pending | | STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.verification-request | |
| access-control | ⏳ Pending | | STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.access-control | |
| reputation-oracle | ⏳ Pending | | STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.reputation-oracle | |

**Update Status**: ✅ Deployed | ❌ Failed | ⏳ Pending

---

## 🔍 Post-Deployment Verification

### For Each Deployed Contract:
1. **Check Transaction Status**:
   ```
   https://explorer.stacks.co/txid/YOUR_TX_ID?chain=testnet
   ```

2. **Verify Contract Address**:
   ```
   https://explorer.stacks.co/address/STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72?chain=testnet
   ```

3. **Test Contract Functions**:
   ```
   https://explorer.stacks.co/sandbox/contract-call?chain=testnet
   ```

---

## ⚙️ Update Environment Configuration

After successful deployment, update your `.env` file:

```bash
# Stacks Configuration
STACKS_NETWORK=testnet
DEPLOYER_ADDRESS=STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72

# Contract Addresses (update with actual addresses after deployment)
IDENTITY_REGISTRY_CONTRACT=STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.identity-registry
CREDENTIAL_ISSUER_CONTRACT=STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.credential-issuer
VERIFICATION_REQUEST_CONTRACT=STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.verification-request
ACCESS_CONTROL_CONTRACT=STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.access-control
REPUTATION_ORACLE_CONTRACT=STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.reputation-oracle
```

---

## 🧪 Testing Deployed Contracts

### Test Identity Registry:
```clarity
;; Call read-only function
(contract-call? .identity-registry get-identity-count)
```

### Test Credential Issuer:
```clarity
;; Call read-only function  
(contract-call? .credential-issuer get-issuer-count)
```

---

## 🚨 Troubleshooting

### Common Issues:

1. **"Insufficient Balance"**
   - Get more testnet STX from faucet
   - Wait for previous transactions to confirm

2. **"Contract Name Already Exists"**
   - Use a different contract name
   - Check if contract was already deployed

3. **"Invalid Contract Code"**
   - Check for syntax errors
   - Ensure proper Clarity formatting

4. **"Transaction Failed"**
   - Check gas fees
   - Verify wallet connection
   - Try again with higher fee

### Getting Help:
- **Stacks Discord**: https://discord.gg/stacks
- **Documentation**: https://docs.stacks.co/
- **GitHub Issues**: https://github.com/hirosystems/stacks-blockchain/issues

---

## ✅ Success Criteria

Your deployment is successful when:

1. ✅ All 5 contracts deployed without errors
2. ✅ All transaction IDs confirmed on explorer
3. ✅ Contract addresses accessible and readable
4. ✅ Environment variables updated
5. ✅ Basic contract functions callable

---

## 📞 Next Steps After Deployment

1. **Update Backend Configuration**
   - Restart backend server with new contract addresses
   - Test API endpoints with deployed contracts

2. **Test Frontend Integration**
   - Connect wallet to frontend
   - Test identity creation
   - Test credential operations

3. **Run Integration Tests**
   - Test full user flow
   - Verify blockchain interactions
   - Check transaction confirmations

---

**🎉 Ready to deploy? Start with Method 1 (Browser-Based) for the easiest experience!**

**⚠️ Remember**: Keep all transaction IDs and contract addresses for your records!