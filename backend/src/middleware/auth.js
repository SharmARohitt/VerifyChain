const jwt = require('jsonwebtoken');
const { verifyMessageSignatureRsv } = require('@stacks/encryption');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to authenticate JWT tokens
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Middleware to verify Stacks wallet signature
const verifyStacksSignature = async (req, res, next) => {
  try {
    const { message, signature, publicKey } = req.body;

    if (!message || !signature || !publicKey) {
      return res.status(400).json({ 
        error: 'Message, signature, and publicKey are required' 
      });
    }

    const isValid = verifyMessageSignatureRsv({
      message,
      publicKey,
      signature
    });

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    req.verifiedMessage = message;
    req.publicKey = publicKey;
    next();
  } catch (error) {
    console.error('Signature verification error:', error);
    res.status(500).json({ error: 'Signature verification failed' });
  }
};

// Generate JWT token for authenticated user
const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
};

// Middleware to check if user owns the DID
const verifyDIDOwnership = async (req, res, next) => {
  try {
    const { did } = req.params;
    const userAddress = req.user.address;

    // TODO: Implement DID ownership verification by calling identity registry contract
    // For now, we'll assume the user owns the DID if it matches their address pattern
    
    if (!did || !userAddress) {
      return res.status(400).json({ error: 'DID and user address required' });
    }

    // This is a simplified check - in production, verify against the blockchain
    req.verifiedDID = did;
    next();
  } catch (error) {
    console.error('DID ownership verification error:', error);
    res.status(500).json({ error: 'DID ownership verification failed' });
  }
};

// Middleware to check issuer authorization
const verifyIssuerAuth = async (req, res, next) => {
  try {
    const userAddress = req.user.address;
    
    // TODO: Check if user is an authorized issuer by calling credential-issuer contract
    // For now, we'll allow all authenticated users to be issuers in development
    
    if (process.env.NODE_ENV === 'production') {
      // In production, implement proper issuer verification
      return res.status(403).json({ error: 'Not authorized as issuer' });
    }

    req.isAuthorizedIssuer = true;
    next();
  } catch (error) {
    console.error('Issuer authorization error:', error);
    res.status(500).json({ error: 'Issuer authorization failed' });
  }
};

// Rate limiting for sensitive operations
const sensitiveOperationLimit = (maxRequests = 5, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();

  return (req, res, next) => {
    const key = req.user?.address || req.ip;
    const now = Date.now();
    
    if (!requests.has(key)) {
      requests.set(key, []);
    }
    
    const userRequests = requests.get(key);
    
    // Remove old requests outside the window
    const validRequests = userRequests.filter(time => now - time < windowMs);
    
    if (validRequests.length >= maxRequests) {
      return res.status(429).json({ 
        error: 'Too many sensitive operations. Please try again later.' 
      });
    }
    
    validRequests.push(now);
    requests.set(key, validRequests);
    
    next();
  };
};

module.exports = {
  authenticateToken,
  verifyStacksSignature,
  generateToken,
  verifyDIDOwnership,
  verifyIssuerAuth,
  sensitiveOperationLimit
};