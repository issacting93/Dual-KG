# 🚀 Quick Start Guide

## Option 1: Automated Script (Recommended)

```bash
./run.sh
```

This script will:
- ✅ Check dependencies
- ✅ Verify API key configuration
- ✅ Start backend and frontend
- ✅ Show you the URLs

## Option 2: Manual Start

### Step 1: Check API Key

Make sure `backend/.env` has your OpenAI API key:

```bash
cat backend/.env
# Should show:
# OPENAI_API_KEY=sk-...
# PORT=3001
```

If not configured:
```bash
cd backend
echo "OPENAI_API_KEY=sk-your-key-here" > .env
echo "PORT=3001" >> .env
```

### Step 2: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
┌─────────────────────────────────────────────┐
│  Dual-KG Backend Server                     │
├─────────────────────────────────────────────┤
│  Running on: http://localhost:3001        │
│  Health:     http://localhost:3001/health │
└─────────────────────────────────────────────┘
```

### Step 3: Start Frontend (New Terminal)

```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### Step 4: Open Browser

Open http://localhost:3000

---

## ✅ Verification

1. **Backend Health Check:**
   ```bash
   curl http://localhost:3001/health
   ```
   Should return JSON with status "ok"

2. **Frontend:**
   - Open http://localhost:3000
   - Should see the Dual-KG interface
   - Top bar should show "🟢 Connected"

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3001 (backend)
lsof -ti:3001 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

### Backend Won't Start

1. Check `.env` file exists:
   ```bash
   ls backend/.env
   ```

2. Check API key is set:
   ```bash
   grep OPENAI_API_KEY backend/.env
   ```

3. Check Node version:
   ```bash
   node --version  # Should be 18+
   ```

### Frontend Shows "Disconnected"

1. Make sure backend is running
2. Check backend logs for errors
3. Check browser console (F12) for errors
4. Verify backend URL in frontend:
   ```bash
   grep VITE_BACKEND_URL .env 2>/dev/null || echo "Using default: http://localhost:3001"
   ```

### Dependencies Not Installed

```bash
# Frontend
npm install

# Backend
cd backend
npm install
```

---

## 📝 Next Steps

1. **Start a conversation** - Type in the chat interface
2. **View markers** - See extracted markers in real-time
3. **Explore timeline** - Switch to timeline view
4. **3D network** - Switch to 3D graph view
5. **Load conversations** - Click "🔄 Refresh List" in sidebar

---

## 🎮 Keyboard Shortcuts

- `Ctrl/Cmd + P` - Open command palette
- Click tabs - Switch between panes
- Click × - Close a pane

---

**Need more help?** See [docs/troubleshooting/](./docs/troubleshooting/)

