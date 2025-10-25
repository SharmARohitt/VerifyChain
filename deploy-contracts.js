#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Your Leather Testnet4 wallet address
const DEPLOYER_ADDRESS = 'STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72';
const TESTNET_API = 'https://api.testnet.hiro.so';

console.log('🚀 VerifyChain Smart Contract Deployment Plan');
console.log('='.repeat(60));
console.log(`📍 Deployer Address: ${DEPLOYER_ADDRESS}`);
console.log(`🌐 Network: Stacks Testnet4`);
console.log(`🔗 API Endpoint: ${TESTNET_API}`);
console.log('');

// Contract deployment order (dependencies first)
const contracts = [
  {
    name: 'identity-registry',
    file: 'contracts/identity-registry.clar',
    description: 'Manages decentralized identifiers (DIDs) and identity commitments'
  },
  {
    name: 'credential-issuer',
    file: 'contracts/credential-issuer.clar',
    description: 'Handles verifiable credential issuance and management'
  },
  {
    name: 'verification-request',
    file: 'contracts/verification-request.clar',
    description: 'Manages verification requests from third-party dApps'
  },
  {
    name: 'access-control',
    file: 'contracts/access-control.clar',
    description: 'Controls user permissions for credential sharing'
  },
  {
    name: 'reputation-oracle',
    file: 'contracts/reputation-oracle.clar',
    description: 'Tracks issuer credibility and user verification history'
  }
];

console.log('📋 Contracts to Deploy:');
console.log('');

contracts.forEach((contract, index) => {
  console.log(`${index + 1}. ${contract.name}`);
  console.log(`   📄 File: ${contract.file}`);
  console.log(`   📝 Description: ${contract.description}`);
  console.log(`   🔗 Contract Address: ${DEPLOYER_ADDRESS}.${contract.name}`);
  console.log('');
});

console.log('🔧 Deployment Methods Available:');
console.log('');
console.log('1. 📱 BROWSER-BASED DEPLOYMENT (Recommended)');
console.log('   • Open Stacks Explorer: https://explorer.stacks.co/sandbox/deploy');
console.log('   • Connect your Leather wallet');
console.log('   • Copy and paste each contract code');
console.log('   • Deploy one by one in the specified order');
console.log('');
console.log('2. 🖥️  CLARINET CLI DEPLOYMENT');
console.log('   • Requires Clarinet CLI installation');
console.log('   • Uses clarinet deployments apply --testnet');
console.log('   • Needs private key configuration');
console.log('');
console.log('3. 🔧 STACKS.JS PROGRAMMATIC DEPLOYMENT');
console.log('   • Uses JavaScript/Node.js');
console.log('   • Requires wallet integration');
console.log('   • Can be automated');
console.log('');

// Check if contract files exist
console.log('✅ Pre-deployment Checks:');
console.log('');

let allFilesExist = true;
contracts.forEach((contract) => {
  const filePath = path.join(__dirname, contract.file);
  const exists = fs.existsSync(filePath);
  console.log(`${exists ? '✅' : '❌'} ${contract.file} ${exists ? 'exists' : 'NOT FOUND'}`);
  if (!allFilesExist) allFilesExist = false;
});

console.log('');

if (allFilesExist) {
  console.log('🎉 All contract files are ready for deployment!');
} else {
  console.log('⚠️  Some contract files are missing. Please check the files above.');
}

console.log('');
console.log('📋 DEPLOYMENT INSTRUCTIONS:');
console.log('');
console.log('STEP 1: Check STX Balance');
console.log(`Visit: https://explorer.stacks.co/address/${DEPLOYER_ADDRESS}?chain=testnet`);
console.log('Ensure you have sufficient STX for transaction fees (~0.1 STX per contract)');
console.log('');
console.log('STEP 2: Deploy via Browser (Easiest Method)');
console.log('1. Open: https://explorer.stacks.co/sandbox/deploy?chain=testnet');
console.log('2. Connect your Leather wallet');
console.log('3. For each contract below, copy the code and deploy:');
console.log('');

// Generate deployment commands for each contract
contracts.forEach((contract, index) => {
  console.log(`CONTRACT ${index + 1}: ${contract.name.toUpperCase()}`);
  console.log(`Contract Name: ${contract.name}`);
  console.log(`Expected Address: ${DEPLOYER_ADDRESS}.${contract.name}`);
  
  try {
    const contractCode = fs.readFileSync(path.join(__dirname, contract.file), 'utf8');
    console.log('Contract Code:');
    console.log('```clarity');
    console.log(contractCode.substring(0, 200) + '...');
    console.log('```');
  } catch (error) {
    console.log('❌ Could not read contract file');
  }
  
  console.log('');
});

console.log('STEP 3: Verify Deployments');
console.log('After each deployment, verify the contract at:');
contracts.forEach((contract) => {
  console.log(`https://explorer.stacks.co/txid/CONTRACT_TX_ID?chain=testnet`);
});

console.log('');
console.log('STEP 4: Update Environment Variables');
console.log('After successful deployment, update your .env file:');
console.log('');
contracts.forEach((contract) => {
  const envVar = contract.name.toUpperCase().replace('-', '_') + '_CONTRACT';
  console.log(`${envVar}=${DEPLOYER_ADDRESS}.${contract.name}`);
});

console.log('');
console.log('🔐 SECURITY NOTES:');
console.log('• Never share your private keys');
console.log('• Always verify contract addresses after deployment');
console.log('• Test with small amounts first');
console.log('• Keep transaction IDs for reference');
console.log('');
console.log('📞 Need Help?');
console.log('• Stacks Discord: https://discord.gg/stacks');
console.log('• Documentation: https://docs.stacks.co/');
console.log('• Explorer: https://explorer.stacks.co/');

// Generate individual contract files for easy copying
console.log('');
console.log('📁 Generating individual contract files for easy deployment...');

const outputDir = path.join(__dirname, 'deployment-contracts');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

contracts.forEach((contract) => {
  try {
    const contractCode = fs.readFileSync(path.join(__dirname, contract.file), 'utf8');
    const outputFile = path.join(outputDir, `${contract.name}.clar`);
    fs.writeFileSync(outputFile, contractCode);
    console.log(`✅ Created: deployment-contracts/${contract.name}.clar`);
  } catch (error) {
    console.log(`❌ Failed to copy: ${contract.file}`);
  }
});

console.log('');
console.log('🎯 READY FOR DEPLOYMENT!');
console.log('Use the files in the deployment-contracts/ folder for easy copy-paste deployment.');
console.log('');
console.log('Good luck with your deployment! 🚀');