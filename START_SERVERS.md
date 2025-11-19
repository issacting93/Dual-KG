# Starting the Servers

## Step 1: Update .env File

**Manually edit `backend/.env`:**

Change line 1 from:
```
ANTHROPIC_API_KEY=sk-proj-...
```

To:
```
OPENAI_API_KEY=sk-proj-...
```

Keep your API key, just change the variable name!

---

## Step 2: Install Dependencies

**Terminal 1 - Backend:**
```bash
cd "/Users/zac/Documents/Documents-it/Obsidian-Notes/AI-Design/Dual-KG/backend"
npm install
```

This will install the `openai` package.

---

## Step 3: Start Backend Server

**Keep Terminal 1 open, run:**
```bash
npm run dev
```

**Expected output:**
```
🚀 Initializing Dual-KG backend...
✓ Backend ready

┌─────────────────────────────────────────────┐
│  Dual-KG Backend Server                     │
├─────────────────────────────────────────────┤
│  Running on: http://localhost:3001          │
│  Health:     http://localhost:3001/health   │
└─────────────────────────────────────────────┘
```

**Leave this terminal running!**

---

## Step 4: Start Frontend Server

**Open Terminal 2 (new terminal window):**
```bash
cd "/Users/zac/Documents/Documents-it/Obsidian-Notes/AI-Design/Dual-KG"
npm run dev
```

**Expected output:**
```
VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

**Leave this terminal running too!**

---

## Step 5: Open Browser

1. Go to: **http://localhost:3000**
2. Look for: **Green "✓ Backend Connected" badge** in the top right
3. Test: Type a message like "I'm really frustrated with this problem"
4. Watch: Markers should appear below your message!

---

## Troubleshooting

**Backend shows "API key not configured"?**
- Check `.env` file has `OPENAI_API_KEY` (not `ANTHROPIC_API_KEY`)
- Restart backend server after changing .env

**Frontend shows "Backend Disconnected"?**
- Make sure backend is running on port 3001
- Check: `curl http://localhost:3001/health`

**No markers appear?**
- Check browser console (F12) for errors
- Check backend terminal for API errors
- Verify API key is valid OpenAI key (starts with `sk-`)

---

**You're all set!** 🚀

