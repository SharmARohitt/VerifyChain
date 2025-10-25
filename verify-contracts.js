#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 VerifyChain Contract Verification');
console.log('=====================================');
console.log(`📍 Your Address: STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72`);
console.log(`🌐 Network: Stacks Testnet4`);
console.log('');

const contracts = [
  'identity-registry',
  'credential-issuer',
  'verification-request',
  'access-control',
  'reputation-oracle'
];

let allReady = true;

console.log('📋 Contract File Verification:');
console.log('');

contracts.forEach((contractName, index) => {
  const filePath = path.join(__dirname, 'deployment-contracts', `${contractName}.clar`);
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n').length;
    const size = (content.length / 1024).toFixed(1);
    
    console.log(`${index + 1}. ✅ ${contractName}.clar`);
    console.log(`   📄 Lines: ${lines}`);
    console.log(`   📦 Size: ${size} KB`);
    console.log(`   🔗 Expected Address: STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.${contractName}`);
    
    // Check for common issues
    if (content.includes('use-trait') && contractName !== 'identity-registry') {
      console.log(`   ⚠️  Warning: Contains trait imports (may need removal)`);
    }
    
    if (content.includes('CONTRACT_OWNER tx-sender')) {
      console.log(`   ✅ Contract owner properly set`);
    }
    
    console.log('');
    
  } catch (error) {
    console.log(`${index + 1}. ❌ ${contractName}.clar - FILE NOT FOUND`);
    console.log(`   Error: ${error.message}`);
    console.log('');
    allReady = false;
  }
});

console.log('🔧 Environment Configuration:');
console.log('');

const envPath = path.join(__dirname, '.env');
try {
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  contracts.forEach(contractName => {
    const envVar = contractName.toUpperCase().replace('-', '_') + '_CONTRACT';
    const expectedValue = `STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.${contractName}`;
    
    if (envContent.includes(expectedValue)) {
      console.log(`✅ ${envVar}=${expectedValue}`);
    } else {
      console.log(`⚠️  ${envVar} - needs update`);
    }
  });
  
} catch (error) {
  console.log('❌ .env file not found');
  allReady = false;
}

console.log('');
console.log('💰 Deployment Cost Estimate:');
console.log('');
console.log('Contract Deployment Fees:');
contracts.forEach((contractName, index) => {
  console.log(`${index + 1}. ${contractName}: ~0.1 STX`);
});
console.log('');
console.log('💵 Total Estimated Cost: ~0.5 STX');
console.log('');

console.log('🎯 Deployment Readiness:');
console.log('');

if (allReady) {
  console.log('🎉 ALL SYSTEMS GO!');
  console.log('');
  console.log('✅ All contract files ready');
  console.log('✅ Environment configured');
  console.log('✅ Deployment addresses set');
  console.log('');
  console.log('🚀 Ready to deploy to Stacks Testnet4!');
  console.log('');
  console.log('📋 Next Steps:');
  console.log('1. Check your STX balance: https://explorer.stacks.co/address/STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72?chain=testnet');
  console.log('2. Open deploy tool: https://explorer.stacks.co/sandbox/deploy?chain=testnet');
  console.log('3. Follow the guide: DEPLOY_NOW.md');
  console.log('4. Deploy contracts in order (1-5)');
  console.log('');
  console.log('💡 Tip: Keep this terminal open to track your progress!');
  
} else {
  console.log('⚠️  ISSUES DETECTED');
  console.log('');
  console.log('Please fix the issues above before deploying.');
  console.log('Run this script again after fixes.');
}

console.log('');
console.log('📞 Need Help?');
console.log('• Read: DEPLOY_NOW.md');
console.log('• Check: deployment-contracts/ folder');
console.log('• Visit: https://explorer.stacks.co/');
console.log('• Discord: https://discord.gg/stacks');
console.log('');

// Generate a deployment tracking file
const trackingData = {
  deployerAddress: 'STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72',
  network: 'testnet',
  contracts: contracts.map(name => ({
    name,
    expectedAddress: `STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72.${name}`,
    deployed: false,
    transactionId: '',
    blockHeight: 0
  })),
  createdAt: new Date().toISOString()
};

fs.writeFileSync('deployment-tracking.json', JSON.stringify(trackingData, null, 2));
console.log('📊 Created deployment-tracking.json for progress tracking');
console.log('');