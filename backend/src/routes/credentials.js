const express = require('express');
const { body, validationResult } = require('express-validator');
const { asyncHandler } = require('../middleware/errorHandler');
const stacksConfig = require('../config/stacks');

const router = express.Router();

// Get credential by ID
router.get('/:credentialId', asyncHandler(async (req, res) => {
  const { credentialId } = req.params;

  try {
    const credential = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.credentialIssuer.split('.')[0],
      'credential-issuer',
      'get-credential',
      [`"${credentialId}"`]
    );

    if (!credential.result) {
      return res.status(404).json({ error: 'Credential not found' });
    }

    res.json(credential.result);
  } catch (error) {
    console.error('Get credential error:', error);
    res.status(500).json({ error: 'Failed to retrieve credential' });
  }
}));

// Get user credentials
router.get('/user/:userDid', asyncHandler(async (req, res) => {
  const { userDid } = req.params;
  const { page = 1, limit = 10, credentialType } = req.query;

  try {
    // This would typically involve querying a database or indexer
    // For now, we'll return a mock response
    const credentials = [];
    
    res.json({
      data: credentials,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: 0,
        totalPages: 0
      }
    });
  } catch (error) {
    console.error('Get user credentials error:', error);
    res.status(500).json({ error: 'Failed to retrieve user credentials' });
  }
}));

// Verify credential
router.get('/:credentialId/verify', asyncHandler(async (req, res) => {
  const { credentialId } = req.params;

  try {
    const verification = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.credentialIssuer.split('.')[0],
      'credential-issuer',
      'verify-credential',
      [`"${credentialId}"`]
    );

    res.json({
      success: true,
      valid: verification.result !== null,
      credential: verification.result,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Credential verification error:', error);
    res.status(500).json({ error: 'Failed to verify credential' });
  }
}));

// Issue credential (for authorized issuers)
router.post('/issue', [
  body('issuerDid').notEmpty().withMessage('Issuer DID is required'),
  body('subjectDid').notEmpty().withMessage('Subject DID is required'),
  body('credentialType').notEmpty().withMessage('Credential type is required'),
  body('credentialHash').isLength({ min: 64, max: 64 }).withMessage('Invalid credential hash'),
  body('signature').notEmpty().withMessage('Signature is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    issuerDid,
    subjectDid,
    credentialType,
    credentialHash,
    signature,
    expiresAt,
    metadataUri
  } = req.body;

  try {
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.credentialIssuer.split('.')[0],
      'credential-issuer',
      'issue-credential',
      [
        `"${issuerDid}"`,
        `"${subjectDid}"`,
        `"${credentialType}"`,
        `0x${credentialHash}`,
        `0x${signature}`,
        expiresAt ? `(some u${expiresAt})` : 'none',
        metadataUri ? `(some "${metadataUri}")` : 'none'
      ],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Credential issuance transaction submitted'
    });
  } catch (error) {
    console.error('Credential issuance error:', error);
    res.status(500).json({ error: 'Failed to issue credential' });
  }
}));

// Revoke credential
router.post('/:credentialId/revoke', asyncHandler(async (req, res) => {
  const { credentialId } = req.params;

  try {
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.credentialIssuer.split('.')[0],
      'credential-issuer',
      'revoke-credential',
      [`"${credentialId}"`],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Credential revocation transaction submitted'
    });
  } catch (error) {
    console.error('Credential revocation error:', error);
    res.status(500).json({ error: 'Failed to revoke credential' });
  }
}));

module.exports = router;