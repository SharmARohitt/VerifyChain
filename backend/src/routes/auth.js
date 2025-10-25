const express = require('express');
const { body, validationResult } = require('express-validator');
const { verifyStacksSignature, generateToken } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { getAddressFromPublicKey } = require('@stacks/transactions');

const router = express.Router();

// Authentication with Stacks wallet signature
router.post('/login', [
  body('message').notEmpty().withMessage('Message is required'),
  body('signature').notEmpty().withMessage('Signature is required'),
  body('publicKey').notEmpty().withMessage('Public key is required')
], verifyStacksSignature, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { publicKey } = req.body;
    
    // Get Stacks address from public key
    const address = getAddressFromPublicKey(publicKey);
    
    // Generate JWT token
    const token = generateToken({
      address,
      publicKey,
      loginTime: Date.now()
    });

    res.json({
      success: true,
      token,
      user: {
        address,
        publicKey
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
}));

// Generate challenge message for wallet signing
router.get('/challenge/:address', asyncHandler(async (req, res) => {
  const { address } = req.params;
  const timestamp = Date.now();
  const nonce = Math.random().toString(36).substring(2, 15);
  
  const message = `VerifyChain Login Challenge
Address: ${address}
Timestamp: ${timestamp}
Nonce: ${nonce}
Please sign this message to authenticate with VerifyChain.`;

  res.json({
    message,
    timestamp,
    nonce
  });
}));

// Refresh token
router.post('/refresh', [
  body('token').notEmpty().withMessage('Token is required')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { token } = req.body;
    
    // Verify the existing token (allowing expired tokens for refresh)
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { ignoreExpiration: true });
    
    // Check if token is not too old (max 7 days)
    const tokenAge = Date.now() - decoded.loginTime;
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
    
    if (tokenAge > maxAge) {
      return res.status(401).json({ error: 'Token too old, please login again' });
    }
    
    // Generate new token
    const newToken = generateToken({
      address: decoded.address,
      publicKey: decoded.publicKey,
      loginTime: decoded.loginTime // Keep original login time
    });

    res.json({
      success: true,
      token: newToken,
      user: {
        address: decoded.address,
        publicKey: decoded.publicKey
      }
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
}));

// Logout (client-side token removal, but we can blacklist if needed)
router.post('/logout', asyncHandler(async (req, res) => {
  // In a more sophisticated setup, you might want to blacklist the token
  // For now, we rely on client-side token removal
  
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
}));

// Verify token endpoint
router.get('/verify', require('../middleware/auth').authenticateToken, asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: {
      address: req.user.address,
      publicKey: req.user.publicKey
    }
  });
}));

module.exports = router;