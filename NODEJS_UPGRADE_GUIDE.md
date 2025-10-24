# Node.js Upgrade Guide

Your Data Scorecard frontend requires Node.js 20+ but you currently have Node.js 18.19.1.

---

## Quick Upgrade Options

### Option 1: Install Node.js 20 Directly (Easiest)

#### For Windows:

1. **Download Node.js 20 LTS:**
   - Go to: https://nodejs.org/
   - Click **"Download Node.js (LTS)"** - should be version 20.x or 22.x
   - Download the **Windows Installer (.msi)** for your system (64-bit recommended)

2. **Run the Installer:**
   - Double-click the downloaded `.msi` file
   - Follow the installation wizard
   - Accept the license agreement
   - Use default installation path
   - Check "Automatically install necessary tools"
   - Click **Install**

3. **Verify Installation:**
   ```bash
   # Close and reopen your terminal, then run:
   node --version
   # Should show: v20.x.x or v22.x.x

   npm --version
   # Should show: 10.x.x or higher
   ```

4. **Start Your Frontend:**
   ```bash
   cd "AI Training - Data Scorecard/frontend"
   npm run dev
   ```

---

### Option 2: Use NVM (Node Version Manager) - Recommended for Developers

NVM lets you switch between Node.js versions easily.

#### For Windows (using nvm-windows):

1. **Download NVM for Windows:**
   - Go to: https://github.com/coreybutler/nvm-windows/releases
   - Download **nvm-setup.exe** (latest version)
   - Run the installer

2. **Install Node.js 20:**
   ```bash
   # Check NVM is installed
   nvm version

   # List available Node versions
   nvm list available

   # Install Node.js 20 LTS
   nvm install 20

   # Use Node.js 20
   nvm use 20

   # Verify
   node --version
   ```

3. **Set as Default:**
   ```bash
   nvm alias default 20
   ```

---

### Option 3: Use Compatible Vite Version (Quick Fix)

If you can't upgrade Node.js right now, use an older Vite version:

```bash
cd "AI Training - Data Scorecard/frontend"

# Downgrade Vite to version 4 (compatible with Node 18)
npm install vite@4.5.3 @vitejs/plugin-react@4.3.1 -D

# Start the dev server
npm run dev
```

**Note:** This is a temporary solution. Vite 4 works but misses some features.

---

## Step-by-Step: Installing Node.js 20 on Windows

### 1. **Uninstall Old Node.js (Optional but Recommended)**

**Via Windows Settings:**
- Press `Win + I` to open Settings
- Go to **Apps** → **Installed apps**
- Search for **Node.js**
- Click the three dots → **Uninstall**
- Restart your terminal

### 2. **Download Node.js 20 LTS**

- Visit: https://nodejs.org/en/download/
- Click **"Download Node.js (LTS)"**
- Choose **Windows Installer (.msi)** for 64-bit
- File name will be like: `node-v20.x.x-x64.msi`

### 3. **Install Node.js 20**

- Run the downloaded `.msi` file
- Click **Next** through the wizard
- Accept the license agreement
- Choose installation directory (default is fine)
- Select components:
  - ✅ Node.js runtime
  - ✅ npm package manager
  - ✅ Add to PATH
  - ✅ Automatically install necessary tools
- Click **Install**
- Wait for installation to complete
- Click **Finish**

### 4. **Verify Installation**

**IMPORTANT:** Close all open terminals and open a new one!

```bash
# Check Node.js version
node --version
# Expected: v20.x.x or v22.x.x

# Check npm version
npm --version
# Expected: 10.x.x or higher

# Check installation path
where node
# Should show: C:\Program Files\nodejs\node.exe
```

### 5. **Reinstall Frontend Dependencies**

```bash
cd "AI Training - Data Scorecard/frontend"

# Remove old node_modules
rm -rf node_modules
rm package-lock.json

# Reinstall with Node 20
npm install

# Start the dev server
npm run dev
```

---

## Troubleshooting

### ❌ "node: command not found"

**Fix:**
1. Close and reopen your terminal
2. Check if Node.js is in PATH:
   ```bash
   echo $PATH
   ```
3. If not, add to PATH manually:
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add: `C:\Program Files\nodejs\`
   - Restart terminal

### ❌ Still showing old version

**Fix:**
1. Close ALL terminals and VS Code
2. Open fresh terminal
3. Run `node --version` again
4. If still old, uninstall old Node.js first

### ❌ Permission errors during installation

**Fix:**
- Run the installer as Administrator
- Right-click `.msi` file → "Run as administrator"

### ❌ "Cannot find module" errors

**Fix:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

---

## After Upgrading Node.js

### Start Your Complete Application:

**Terminal 1 - Backend:**
```bash
cd "AI Training - Data Scorecard"
npm start
```
Backend runs on: http://localhost:3000

**Terminal 2 - Frontend:**
```bash
cd "AI Training - Data Scorecard/frontend"
npm run dev
```
Frontend runs on: http://localhost:5173

### Open in Browser:
- **Frontend UI:** http://localhost:5173
- **Backend API:** http://localhost:3000/api

---

## Verification Checklist

After upgrading, verify everything works:

- [ ] `node --version` shows 20.x or higher
- [ ] `npm --version` shows 10.x or higher
- [ ] Backend starts without errors
- [ ] Frontend dev server starts
- [ ] Can access http://localhost:5173
- [ ] Dashboard loads successfully
- [ ] Can click "Run New Assessment"
- [ ] Can view scorecard details

---

## Quick Reference

| What | Where | Status |
|------|-------|--------|
| Backend | http://localhost:3000 | ✅ Running |
| Frontend | http://localhost:5173 | ⚠️ Needs Node 20 |
| API Docs | http://localhost:3000/api/health | ✅ Working |
| Email Setup | See EMAIL_SETUP.md | ⚠️ Needs app password |

---

## Alternative: Use Docker (Advanced)

If you prefer not to install Node.js globally, use Docker:

```dockerfile
# Dockerfile for frontend
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["npm", "run", "dev"]
```

```bash
docker build -t data-scorecard-frontend .
docker run -p 5173:5173 data-scorecard-frontend
```

---

## Need Help?

1. **Check Node.js official docs:** https://nodejs.org/docs/
2. **NVM for Windows:** https://github.com/coreybutler/nvm-windows
3. **Vite requirements:** https://vitejs.dev/guide/

---

## Current Status

**Your Application:**
- ✅ Backend: Complete and running
- ✅ Frontend: Complete but needs Node 20
- ✅ Email alerts: Configured (needs app password)
- ✅ Professional UI: Built and ready
- ✅ Documentation: Complete

**After Node.js 20 upgrade, you'll be 100% operational!** 🚀
