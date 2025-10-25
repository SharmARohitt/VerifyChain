const express = require('express');
const { body, validationResult } = require('express-validator');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyIssuerAuth } = require('../middleware/auth');
const stacksConfig = require('../config/stacks');

const router = express.Router();

// Get issuer information
router.get('/:issuerDid', asyncHandler(async (req, res) => {
  const { issuerDid } = req.params;

  try {
    const issuer = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.credentialIssuer.split('.')[0],
      'credential-issuer',
      'get-issuer',
      [`"${issuerDid}"`]
    );

    if (!issuer.result) {
      return res.status(404).json({ error: 'Issuer not found' });
    }

    res.json(issuer.result);
  } catch (error) {
    console.error('Get issuer error:', error);
    res.status(500).json({ error: 'Failed to retrieve issuer information' });
  }
}));

// Get all issuers (paginated)
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sortBy = 'reputation', sortOrder = 'desc' } = req.query;

  try {
    // This would typically query a database or indexer for paginated results
    // For now, we'll return a mock response
    const issuers = [];

    res.json({
      data: issuers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: 0,
        totalPages: 0
      }
    });
  } catch (error) {
    console.error('Get issuers error:', error);
    res.status(500).json({ error: 'Failed to retrieve issuers' });
  }
}));

// Register as an issuer
router.post('/register', [
  body('issuerDid').notEmpty().withMessage('Issuer DID is required'),
  body('name').isLength({ min: 1, max: 128 }).withMessage('Name must be 1-128 characters'),
  body('description').isLength({ min: 1, max: 256 }).withMessage('Description must be 1-256 characters'),
  body('website').optional().isURL().withMessage('Invalid website URL'),
  body('publicKey').isLength({ min: 66, max: 66 }).withMessage('Invalid public key format')
], verifyIssuerAuth, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { issuerDid, name, description, website, publicKey } = req.body;

  try {
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.credentialIssuer.split('.')[0],
      'credential-issuer',
      'register-issuer',
      [
        `"${issuerDid}"`,
        `"${name}"`,
        `"${description}"`,
        website ? `(some "${website}")` : 'none',
        `0x${publicKey}`
      ],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Issuer registration transaction submitted'
    });
  } catch (error) {
    console.error('Issuer registration error:', error);
    res.status(500).json({ error: 'Failed to register issuer' });
  }
}));

// Rate an issuer
router.post('/:issuerDid/rate', [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 256 }).withMessage('Comment too long')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { issuerDid } = req.params;
  const { rating, comment } = req.body;

  try {
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.reputationOracle.split('.')[0],
      'reputation-oracle',
      'rate-issuer',
      [
        `"${issuerDid}"`,
        `u${rating}`,
        comment ? `(some "${comment}")` : 'none'
      ],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Issuer rating submitted'
    });
  } catch (error) {
    console.error('Issuer rating error:', error);
    res.status(500).json({ error: 'Failed to rate issuer' });
  }
}));

// Get issuer reputation score
router.get('/:issuerDid/reputation', asyncHandler(async (req, res) => {
  const { issuerDid } = req.params;

  try {
    const reputation = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.reputationOracle.split('.')[0],
      'reputation-oracle',
      'get-issuer-reputation',
      [`"${issuerDid}"`]
    );

    const score = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.reputationOracle.split('.')[0],
      'reputation-oracle',
      'get-issuer-score',
      [`"${issuerDid}"`]
    );

    res.json({
      issuerDid,
      reputation: reputation.result,
      score: score.result,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Get issuer reputation error:', error);
    res.status(500).json({ error: 'Failed to retrieve issuer reputation' });
  }
}));

// Flag suspicious activity
router.post('/flag', [
  body('target').notEmpty().withMessage('Target is required'),
  body('reason').isLength({ min: 1, max: 256 }).withMessage('Reason must be 1-256 characters'),
  body('severity').isInt({ min: 1, max: 5 }).withMessage('Severity must be between 1 and 5')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { target, reason, severity } = req.body;

  try {
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.reputationOracle.split('.')[0],
      'reputation-oracle',
      'flag-suspicious-activity',
      [
        `"${target}"`,
        `"${reason}"`,
        `u${severity}`
      ],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Suspicious activity report submitted'
    });
  } catch (error) {
    console.error('Flag suspicious activity error:', error);
    res.status(500).json({ error: 'Failed to flag suspicious activity' });
  }
}));

module.exports = router;