const express = require('express');
const { body, validationResult } = require('express-validator');
const { asyncHandler } = require('../middleware/errorHandler');
const stacksConfig = require('../config/stacks');

const router = express.Router();

// Create verification request
router.post('/request', [
  body('subjectDid').notEmpty().withMessage('Subject DID is required'),
  body('requiredCredentials').isArray({ min: 1 }).withMessage('At least one credential type required'),
  body('purpose').notEmpty().withMessage('Purpose is required'),
  body('expiryMinutes').optional().isInt({ min: 1 }).withMessage('Invalid expiry minutes')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    subjectDid,
    requiredCredentials,
    purpose,
    callbackUrl,
    expiryMinutes = 60
  } = req.body;

  try {
    // Convert minutes to blocks (assuming ~10 minute block time)
    const expiryBlocks = Math.ceil(expiryMinutes / 10);

    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.verificationRequest.split('.')[0],
      'verification-request',
      'create-verification-request',
      [
        `"${subjectDid}"`,
        `(list ${requiredCredentials.map(cred => `"${cred}"`).join(' ')})`,
        `"${purpose}"`,
        callbackUrl ? `(some "${callbackUrl}")` : 'none',
        `(some u${expiryBlocks})`
      ],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Verification request created'
    });
  } catch (error) {
    console.error('Verification request creation error:', error);
    res.status(500).json({ error: 'Failed to create verification request' });
  }
}));

// Get verification request
router.get('/request/:requestId', asyncHandler(async (req, res) => {
  const { requestId } = req.params;

  try {
    const request = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.verificationRequest.split('.')[0],
      'verification-request',
      'get-request',
      [`"${requestId}"`]
    );

    if (!request.result) {
      return res.status(404).json({ error: 'Verification request not found' });
    }

    res.json(request.result);
  } catch (error) {
    console.error('Get verification request error:', error);
    res.status(500).json({ error: 'Failed to retrieve verification request' });
  }
}));

// Approve verification request
router.post('/request/:requestId/approve', [
  body('responseData').notEmpty().withMessage('Response data is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { requestId } = req.params;
  const { responseData } = req.body;

  try {
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.verificationRequest.split('.')[0],
      'verification-request',
      'approve-request',
      [
        `"${requestId}"`,
        `"${responseData}"`
      ],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Verification request approved'
    });
  } catch (error) {
    console.error('Verification request approval error:', error);
    res.status(500).json({ error: 'Failed to approve verification request' });
  }
}));

// Deny verification request
router.post('/request/:requestId/deny', asyncHandler(async (req, res) => {
  const { requestId } = req.params;

  try {
    const result = await stacksConfig.makeContractCall(
      stacksConfig.contracts.verificationRequest.split('.')[0],
      'verification-request',
      'deny-request',
      [`"${requestId}"`],
      req.user.privateKey || process.env.DEPLOYER_PRIVATE_KEY
    );

    res.json({
      success: true,
      transactionId: result.txid,
      message: 'Verification request denied'
    });
  } catch (error) {
    console.error('Verification request denial error:', error);
    res.status(500).json({ error: 'Failed to deny verification request' });
  }
}));

// Get user's verification requests
router.get('/user/:userDid/requests', asyncHandler(async (req, res) => {
  const { userDid } = req.params;
  const { status } = req.query;

  try {
    const requests = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.verificationRequest.split('.')[0],
      'verification-request',
      'get-user-pending-requests',
      [`"${userDid}"`]
    );

    res.json(requests.result || []);
  } catch (error) {
    console.error('Get user verification requests error:', error);
    res.status(500).json({ error: 'Failed to retrieve verification requests' });
  }
}));

// Get request status
router.get('/request/:requestId/status', asyncHandler(async (req, res) => {
  const { requestId } = req.params;

  try {
    const status = await stacksConfig.callReadOnlyFunction(
      stacksConfig.contracts.verificationRequest.split('.')[0],
      'verification-request',
      'get-request-status',
      [`"${requestId}"`]
    );

    res.json({
      requestId,
      status: status.result,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Get request status error:', error);
    res.status(500).json({ error: 'Failed to get request status' });
  }
}));

module.exports = router;