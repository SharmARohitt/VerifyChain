const express = require('express');
const { body, validationResult } = require('express-validator');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyDIDOwnership } = require('../middleware/auth');
const stacksConfig = require('../config/stacks');

const router = express.Router();

// Create a new identity
router.post('/create', [
  body('identityHash').isLength({ min: 64, max: 64 }).withMessage('Identity hash must be 64 characters'),
  body('metadataUri').optional().isURL().withMessage('Invalid metadata URI')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { identityHash, metadataUri } = req.body;
  const userAddress = req.user.address;

  try {
    // Call smart contract to create identity
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.identityRegistry.split('.')[0],
      'identity-registry',
      'create-identity',
      [
        `0x${identityHash}`,
        metadataUri ? `"${metadataUri}"` : 'none'
      ],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Identity creation transaction submitted'
    });
  } catch (error) {
    console.error('Identity creation error:', error);
    res.status(500).json({ error: 'Failed to create identity' });
  }
}));

// Get identity by DID
router.get('/:did', asyncHandler(async (req, res) => {
  const { did } = req.params;

  try {
    const identity = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.identityRegistry.split('.')[0],
      'identity-registry',
      'get-identity',
      [`"${did}"`]
    );

    if (!identity.result) {
      return res.status(404).json({ error: 'Identity not found' });
    }

    res.json(identity.result);
  } catch (error) {
    console.error('Get identity error:', error);
    res.status(500).json({ error: 'Failed to retrieve identity' });
  }
}));

// Update identity hash
router.put('/:did', [
  body('identityHash').isLength({ min: 64, max: 64 }).withMessage('Identity hash must be 64 characters')
], verifyDIDOwnership, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { did } = req.params;
  const { identityHash } = req.body;

  try {
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.identityRegistry.split('.')[0],
      'identity-registry',
      'update-identity-hash',
      [
        `"${did}"`,
        `0x${identityHash}`
      ],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Identity update transaction submitted'
    });
  } catch (error) {
    console.error('Identity update error:', error);
    res.status(500).json({ error: 'Failed to update identity' });
  }
}));

// Get user's DID
router.get('/user/:address', asyncHandler(async (req, res) => {
  const { address } = req.params;

  try {
    const userDid = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.identityRegistry.split('.')[0],
      'identity-registry',
      'get-user-did',
      [`'${address}`]
    );

    res.json(userDid.result);
  } catch (error) {
    console.error('Get user DID error:', error);
    res.status(500).json({ error: 'Failed to retrieve user DID' });
  }
}));

module.exports = router;