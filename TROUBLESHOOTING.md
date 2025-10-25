# VerifyChain Troubleshooting Guide

## 🚀 Quick Solutions

### 1. **Backend is running but frontend won't start**

**Problem**: Frontend shows configuration errors or dependency issues.

**Solution**:
```bash
# Run backend and frontend separately
npm run backend    # Terminal 1
npm run frontend   # Terminal 2 (new terminal)
```

### 2. **"Cannot find module" errors**

**Problem**: Missing dependencies or incorrect paths.

**Solution**:
```bash
# Clean install all dependencies
rm -rf node_modules backend/node_modules frontend/node_modules sdk/node_modules
npm run install:all
```

### 3. **Port already in use**

**Problem**: Ports 3000 or 3001 are already occupied.

**Solution**:
```bash
# Kill processes on ports
npx kill-port 3000 3001

# Or change ports in .env file
PORT=3002  # for backend
# Frontend will auto-select next available port
```

### 4. **Database connection errors**

**Problem**: PostgreSQL connection issues.

**Solution**: The project uses a mock database by default, so this shouldn't occur. If you see database errors:
```bash
# Check if the mock database is working
curl http://localhost:3001/health
```

### 5. **Smart contract deployment fails**

**Problem**: Clarinet or Stacks network issues.

**Solution**: Smart contracts are optional for basic functionality:
```bash
# Skip contract deployment for now
# The app will work with mock data
```

## 🔧 Step-by-Step Debugging

### Check System Requirements

1. **Node.js Version**:
   ```bash
   node --version  # Should be 18+
   ```

2. **NPM Version**:
   ```bash
   npm --version   # Should be 8+
   ```

### Verify Installation

1. **Check if dependencies are installed**:
   ```bash
   ls node_modules          # Root dependencies
   ls backend/node_modules  # Backend dependencies
   ls frontend/node_modules # Frontend dependencies
   ```

2. **Reinstall if needed**:
   ```bash
   npm run install:all
   ```

### Test Individual Components

1. **Test Backend Only**:
   ```bash
   npm run backend
   # Should show: "VerifyChain Backend Server running on port 3001"
   # Test: curl http://localhost:3001/health
   ```

2. **Test Frontend Only** (after backend is running):
   ```bash
   npm run frontend
   # Should show: "Local: http://localhost:3000"
   ```

### Common Error Messages

#### "ENOENT: no such file or directory"
- **Cause**: Missing files or incorrect paths
- **Fix**: Ensure you're in the project root directory

#### "Port 3001 already in use"
- **Cause**: Another process is using the port
- **Fix**: `npx kill-port 3001` or change PORT in .env

#### "Cannot resolve module"
- **Cause**: Missing dependencies
- **Fix**: `npm install` in the relevant directory

#### "Permission denied"
- **Cause**: File permissions (mainly on Linux/Mac)
- **Fix**: `chmod +x start.js run-backend.js run-frontend.js`

## 🌐 Network Issues

### API Not Responding

1. **Check if backend is running**:
   ```bash
   curl http://localhost:3001/health
   # Should return: {"status":"OK",...}
   ```

2. **Check firewall/antivirus**:
   - Ensure ports 3000 and 3001 are not blocked
   - Add Node.js to firewall exceptions if needed

### Frontend Can't Connect to Backend

1. **Check API URL in frontend**:
   - Should be `http://localhost:3001`
   - Check browser console for CORS errors

2. **CORS Issues**:
   - Backend is configured to allow localhost:3000
   - If using different ports, update CORS settings

## 🔍 Advanced Debugging

### Enable Debug Logging

```bash
# Set debug environment variable
DEBUG=verifychain:* npm run backend
```

### Check Process Status

```bash
# Windows
netstat -ano | findstr :3001
netstat -ano | findstr :3000

# Linux/Mac
lsof -i :3001
lsof -i :3000
```

### Memory Issues

If you encounter memory issues:
```bash
# Increase Node.js memory limit
node --max-old-space-size=4096 start.js
```

## 📱 Browser Issues

### Frontend Not Loading

1. **Clear browser cache**:
   - Hard refresh: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)
   - Clear cache and cookies for localhost

2. **Check browser console**:
   - Open Developer Tools (F12)
   - Look for JavaScript errors in Console tab
   - Check Network tab for failed requests

3. **Try different browser**:
   - Test in Chrome, Firefox, or Edge
   - Disable browser extensions temporarily

### Wallet Connection Issues

1. **Install Stacks Wallet**:
   - Download from: https://wallet.hiro.so/
   - Or use Leather wallet extension

2. **Network Settings**:
   - Ensure wallet is set to testnet
   - Check if wallet is unlocked

## 🆘 Getting Help

### Before Asking for Help

1. **Check this troubleshooting guide**
2. **Look at console/terminal output for error messages**
3. **Try the basic solutions above**
4. **Note your operating system and Node.js version**

### Where to Get Help

- **GitHub Issues**: [Create an issue](https://github.com/verifychain/verifychain/issues)
- **Discord**: [Join our community](https://discord.gg/verifychain)
- **Email**: support@verifychain.dev

### Information to Include

When reporting issues, please include:

1. **Operating System**: Windows/Mac/Linux + version
2. **Node.js Version**: `node --version`
3. **Error Message**: Full error text from console
4. **Steps to Reproduce**: What you did before the error
5. **Expected vs Actual**: What should happen vs what happened

## 🔄 Reset Everything

If all else fails, complete reset:

```bash
# 1. Stop all processes (Ctrl+C)

# 2. Clean everything
rm -rf node_modules
rm -rf backend/node_modules
rm -rf frontend/node_modules
rm -rf sdk/node_modules
rm -rf .next
rm -rf backend/dist
rm -rf sdk/dist

# 3. Reinstall
npm install
npm run install:all

# 4. Start fresh
npm run backend    # Terminal 1
npm run frontend   # Terminal 2
```

## ✅ Success Indicators

You know everything is working when:

1. **Backend**: 
   - Console shows "VerifyChain Backend Server running on port 3001"
   - `curl http://localhost:3001/health` returns JSON

2. **Frontend**:
   - Console shows "Local: http://localhost:3000"
   - Browser loads the VerifyChain homepage
   - No errors in browser console

3. **Integration**:
   - Can navigate to dashboard
   - Wallet connection prompt appears
   - API calls work (check Network tab in browser dev tools)

---

**Still having issues?** Don't hesitate to reach out for help! 🤝