# Verification Guide

**Quick verification steps to ensure everything works**

---

## Quick Verification

Run the verification script:
```bash
cd AI-Design/Dual-KG
chmod +x verify.sh
./verify.sh
```

Or run manually:

### 1. Build Check
```bash
npm run build
```
**Expected:** Build completes without errors, creates `dist/` folder

### 2. Type Check
```bash
npx tsc --noEmit
```
**Expected:** No TypeScript errors

### 3. Run Both Servers
```bash
./start.sh
```
**Expected:** 
- Backend starts on port 3001
- Frontend starts on port 3000

### 4. Open Browser
Visit: **http://localhost:3000**

**Expected:**
- ✅ Green "Backend Connected" badge
- ✅ Chat interface visible
- ✅ Left sidebar with conversations
- ✅ Can send messages
- ✅ Markers appear after sending

---

## Manual Verification Checklist

- [ ] **Dependencies installed**
  ```bash
  npm install
  cd backend && npm install
  ```

- [ ] **Backend .env configured**
  - File exists: `backend/.env`
  - Contains: `OPENAI_API_KEY=sk-...`

- [ ] **Backend starts**
  ```bash
  cd backend
  npm run dev
  ```
  - Should see: "Running on: http://localhost:3001"

- [ ] **Frontend starts**
  ```bash
  npm run dev
  ```
  - Should see: "Local: http://localhost:3000"

- [ ] **Browser loads**
  - No console errors
  - UI renders correctly
  - Backend status shows "Connected"

- [ ] **Can send messages**
  - Type in chat
  - Markers appear
  - Timeline updates

- [ ] **Can load conversations**
  - Click "🔄 Load from Backend"
  - Conversations appear in sidebar
  - Can click to load

---

## Troubleshooting

**Build fails?**
- Check TypeScript errors: `npx tsc --noEmit`
- Check for missing dependencies: `npm install`

**Type check fails?**
- Check `tsconfig.json` is correct
- Check all imports are valid

**Backend won't start?**
- Check `backend/.env` exists
- Check API key is set
- Check port 3001 is free

**Frontend won't start?**
- Check port 3000 is free
- Check `node_modules` exists
- Check Vite config is correct

**Browser shows errors?**
- Check browser console (F12)
- Check backend is running
- Check network tab for failed requests

---

**All checks passing?** 🎉 You're ready to go!

