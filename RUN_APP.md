# How to Run the Dual-KG App

## Quick Start

### Step 1: Set Up Backend Environment

**Check if `.env` exists:**
```bash
cd backend
ls -la .env
```

**If it doesn't exist, create it:**
```bash
cd backend
cat > .env << EOF
ANTHROPIC_API_KEY=your_api_key_here
PORT=3001
EOF
```

**Or manually create `backend/.env`:**
```
ANTHROPIC_API_KEY=your_actual_api_key
PORT=3001
```

> **Get your API key:** https://console.anthropic.com/

---

### Step 2: Install Dependencies (if needed)

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
# From project root
npm install
```

---

### Step 3: Start Backend Server

**Terminal 1:**
```bash
cd backend
npm run dev
```

**Expected output:**
```
🚀 Initializing Dual-KG backend...
✓ Backend ready
Server running on http://localhost:3001
```

---

### Step 4: Start Frontend Server

**Terminal 2:**
```bash
# From project root (AI-Design/Dual-KG/)
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

---

### Step 5: Open the App

1. Open browser: **http://localhost:3000**
2. Check for green "✓ Backend Connected" badge
3. Type a message in the chat
4. Watch markers appear!

---

## Troubleshooting

### Backend won't start

**Error: "Cannot find module"**
```bash
cd backend
npm install
```

**Error: "ANTHROPIC_API_KEY not found"**
- Check `backend/.env` exists
- Verify API key is correct
- Restart backend server

**Error: "Port 3001 already in use"**
```bash
# Find and kill process
lsof -ti:3001 | xargs kill -9
# Or change PORT in backend/.env
```

---

### Frontend shows "Backend Disconnected"

1. **Check backend is running:**
   ```bash
   curl http://localhost:3001/health
   ```
   Should return: `{"status":"ok",...}`

2. **Check backend logs** for errors

3. **Verify VITE_BACKEND_URL** in frontend `.env` (optional, defaults to localhost:3001)

---

### Markers not appearing

1. **Check browser console** (F12) for errors
2. **Check backend logs** for API errors
3. **Verify API key** is valid in `backend/.env`
4. **Test backend directly:**
   ```bash
   curl -X POST http://localhost:3001/api/chat/extract-markers \
     -H "Content-Type: application/json" \
     -d '{"message":"I am frustrated"}'
   ```

---

## Testing the App

### Test 1: Basic Message
- Type: "I'm really frustrated with this problem"
- Expected: Markers like `emotion_frustrated`, `role_seeker`

### Test 2: Export
- Click "📥 Export Conversation"
- Should download JSON file

### Test 3: Import
- Click "📤 Import Conversation"
- Select exported JSON file
- Should load conversation

### Test 4: Error Handling
- Stop backend server
- Try sending message
- Should show error toast

---

## Development Tips

### Backend Auto-Reload
- Backend uses `nodemon` - auto-restarts on file changes
- Check logs for errors

### Frontend Hot Reload
- Frontend uses Vite - auto-refreshes on file changes
- Check browser console for errors

### Both Servers Running
- Keep both terminals open
- Backend: Terminal 1 (port 3001)
- Frontend: Terminal 2 (port 3000)

---

## Next Steps After Running

1. ✅ Verify backend connection (green badge)
2. ✅ Send test messages
3. ✅ Check markers appear
4. ✅ Test export/import
5. ✅ Explore timeline view
6. ✅ Explore 3D network view

**Ready to demo!** 🚀

