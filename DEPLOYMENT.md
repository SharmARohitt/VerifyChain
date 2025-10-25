# VerifyChain Deployment Guide

This guide provides step-by-step instructions for deploying VerifyChain to production environments.

## 📋 Prerequisites

### System Requirements
- Node.js 18+ 
- PostgreSQL 12+
- Redis 6+ (optional, for caching)
- Clarinet CLI
- Git

### Accounts & Services
- Stacks wallet with STX for deployment
- IPFS/Pinata account for file storage
- Domain name and SSL certificate
- Email service (SendGrid, etc.)

## 🚀 Quick Deployment

### 1. Clone and Setup

```bash
# Clone repository
git clone https://github.com/verifychain/verifychain.git
cd verifychain

# Install dependencies
npm run setup

# Configure environment
cp .env.example .env
# Edit .env with your production values
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb verifychain_production

# Run migrations
npm run db:migrate

# Seed initial data (optional)
npm run db:seed
```

### 3. Deploy Smart Contracts

```bash
# Deploy to Stacks testnet first
npm run deploy:testnet

# After testing, deploy to mainnet
npm run deploy:mainnet
```

### 4. Build and Deploy Services

```bash
# Build all components
npm run build

# Start production services
npm run start
```

## 🔧 Detailed Configuration

### Environment Variables

Create a production `.env` file with the following variables:

```bash
# Network Configuration
STACKS_NETWORK=mainnet
STACKS_API_URL=https://api.hiro.so
DEPLOYER_PRIVATE_KEY=your_mainnet_private_key

# Database
DATABASE_URL=postgresql://user:pass@host:5432/verifychain_prod
REDIS_URL=redis://localhost:6379

# API Configuration
NODE_ENV=production
PORT=3001
API_URL=https://api.verifychain.com
FRONTEND_URL=https://verifychain.com

# Security
JWT_SECRET=your_secure_jwt_secret_256_bits_minimum
CORS_ORIGIN=https://verifychain.com

# IPFS Storage
IPFS_PROJECT_ID=your_pinata_project_id
IPFS_PROJECT_SECRET=your_pinata_secret
IPFS_GATEWAY_URL=https://gateway.pinata.cloud

# Email Notifications
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your_sendgrid_api_key

# Monitoring
SENTRY_DSN=your_sentry_dsn
```

### SSL/TLS Configuration

```nginx
# Nginx configuration
server {
    listen 443 ssl http2;
    server_name verifychain.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 🐳 Docker Deployment

### Docker Compose Setup

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=https://api.verifychain.com
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/verifychain
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  db:
    image: postgres:14
    environment:
      - POSTGRES_DB=verifychain
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### Deploy with Docker

```bash
# Build and start services
docker-compose up -d

# Run database migrations
docker-compose exec backend npm run migrate

# Check logs
docker-compose logs -f
```

## ☁️ Cloud Deployment

### AWS Deployment

#### 1. Infrastructure Setup

```bash
# Install AWS CLI and configure
aws configure

# Create RDS PostgreSQL instance
aws rds create-db-instance \
  --db-instance-identifier verifychain-prod \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password your_password \
  --allocated-storage 20

# Create ElastiCache Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id verifychain-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1
```

#### 2. ECS Deployment

```json
// task-definition.json
{
  "family": "verifychain",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "containerDefinitions": [
    {
      "name": "verifychain-backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/verifychain:latest",
      "portMappings": [
        {
          "containerPort": 3001,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ]
    }
  ]
}
```

### Vercel Deployment (Frontend)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend
cd frontend
vercel --prod

# Configure environment variables in Vercel dashboard
```

### Railway Deployment (Backend)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

## 🔍 Monitoring & Logging

### Health Checks

```javascript
// health-check.js
const axios = require('axios');

async function healthCheck() {
  try {
    const response = await axios.get('https://api.verifychain.com/health');
    console.log('✅ API Health:', response.data);
    
    // Check database connection
    const dbResponse = await axios.get('https://api.verifychain.com/health/db');
    console.log('✅ Database Health:', dbResponse.data);
    
    // Check blockchain connection
    const blockchainResponse = await axios.get('https://api.verifychain.com/health/blockchain');
    console.log('✅ Blockchain Health:', blockchainResponse.data);
    
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    process.exit(1);
  }
}

healthCheck();
```

### Monitoring Setup

```bash
# Install monitoring tools
npm install @sentry/node @sentry/tracing

# Setup log aggregation
npm install winston winston-cloudwatch
```

### Alerting Configuration

```javascript
// monitoring/alerts.js
const { WebClient } = require('@slack/web-api');

const slack = new WebClient(process.env.SLACK_TOKEN);

async function sendAlert(message, severity = 'warning') {
  await slack.chat.postMessage({
    channel: '#verifychain-alerts',
    text: `🚨 ${severity.toUpperCase()}: ${message}`,
    username: 'VerifyChain Monitor'
  });
}

module.exports = { sendAlert };
```

## 🔐 Security Checklist

### Pre-Deployment Security

- [ ] All private keys stored securely (AWS Secrets Manager, etc.)
- [ ] Environment variables configured properly
- [ ] SSL/TLS certificates installed and configured
- [ ] Database connections encrypted
- [ ] API rate limiting enabled
- [ ] CORS configured for production domains only
- [ ] Security headers configured (Helmet.js)
- [ ] Input validation implemented
- [ ] SQL injection protection enabled
- [ ] XSS protection enabled

### Smart Contract Security

- [ ] Contracts audited by security firm
- [ ] Test coverage > 90%
- [ ] Access controls properly implemented
- [ ] Reentrancy protection in place
- [ ] Integer overflow protection
- [ ] Gas optimization completed
- [ ] Emergency pause functionality tested

### Infrastructure Security

- [ ] Firewall rules configured
- [ ] VPC/network isolation implemented
- [ ] Database access restricted
- [ ] Regular security updates scheduled
- [ ] Backup and recovery procedures tested
- [ ] Incident response plan documented

## 📊 Performance Optimization

### Database Optimization

```sql
-- Create indexes for better performance
CREATE INDEX idx_identities_did ON identities(did);
CREATE INDEX idx_credentials_subject_did ON credentials(subject_did);
CREATE INDEX idx_verification_requests_status ON verification_requests(status);
CREATE INDEX idx_verification_requests_created_at ON verification_requests(created_at);
```

### Caching Strategy

```javascript
// Redis caching configuration
const redis = require('redis');
const client = redis.createClient(process.env.REDIS_URL);

// Cache frequently accessed data
async function cacheCredential(credentialId, data) {
  await client.setex(`credential:${credentialId}`, 3600, JSON.stringify(data));
}

async function getCachedCredential(credentialId) {
  const cached = await client.get(`credential:${credentialId}`);
  return cached ? JSON.parse(cached) : null;
}
```

### CDN Configuration

```javascript
// CloudFront distribution for static assets
{
  "Origins": [
    {
      "DomainName": "verifychain.com",
      "Id": "verifychain-origin",
      "CustomOriginConfig": {
        "HTTPPort": 443,
        "OriginProtocolPolicy": "https-only"
      }
    }
  ],
  "DefaultCacheBehavior": {
    "TargetOriginId": "verifychain-origin",
    "ViewerProtocolPolicy": "redirect-to-https",
    "CachePolicyId": "managed-caching-optimized"
  }
}
```

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test

  deploy-contracts:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy Smart Contracts
        run: |
          npm install -g @hirosystems/clarinet-cli
          clarinet deployments apply --mainnet
        env:
          DEPLOYER_PRIVATE_KEY: ${{ secrets.DEPLOYER_PRIVATE_KEY }}

  deploy-backend:
    needs: [test, deploy-contracts]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway up --service backend
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

## 🆘 Troubleshooting

### Common Issues

#### Contract Deployment Fails
```bash
# Check Clarinet configuration
clarinet check

# Verify network connectivity
curl -X GET "https://api.hiro.so/v2/info"

# Check account balance
clarinet console --mainnet
>> (stx-get-balance 'your-address)
```

#### Database Connection Issues
```bash
# Test database connection
psql $DATABASE_URL -c "SELECT version();"

# Check connection pool
npm run db:pool-status
```

#### IPFS Upload Failures
```bash
# Test IPFS connectivity
curl -X POST "https://api.pinata.cloud/pinning/pinFileToIPFS" \
  -H "Authorization: Bearer $PINATA_JWT"
```

### Performance Issues

#### Slow API Responses
```bash
# Check database query performance
npm run db:analyze

# Monitor Redis cache hit rate
redis-cli info stats | grep keyspace_hits
```

#### High Memory Usage
```bash
# Monitor Node.js memory usage
node --inspect server.js

# Check for memory leaks
npm install -g clinic
clinic doctor -- node server.js
```

## 📞 Support

For deployment support:
- 📧 Email: devops@verifychain.dev
- 💬 Discord: [VerifyChain Community](https://discord.gg/verifychain)
- 📖 Docs: [docs.verifychain.dev](https://docs.verifychain.dev)
- 🐛 Issues: [GitHub Issues](https://github.com/verifychain/verifychain/issues)

---

**⚠️ Important**: Always test deployments on testnet first and ensure you have proper backups before deploying to production.