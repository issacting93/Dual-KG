# Dual-KG: Interaction Archaeology System

A research tool for analyzing relational dynamics in human-AI conversations using dual knowledge graphs.

## 🎯 Overview

This system uses two knowledge graphs:
1. **Domain KG**: Defines the relational ontology (roles, stances, social moves, emotions, patterns)
2. **Conversation KG**: Tracks when and how these markers appear in actual conversations

## ✨ Features

- **Marker Extraction**: Uses OpenAI API to automatically extract relational markers from conversation text
- **Timeline Visualization**: See conversation flow with markers over time
- **3D Network Visualization**: Explore domain graph with animated user trajectory overlay
- **Interactive Chat**: Test marker extraction in real-time
- **Multi-Pane Workspace**: Obsidian-inspired UI with multiple views
- **Conversation Management**: Load, save, and switch between conversations
- **Analysis Tools**: Role trajectories, stance shifts, move sequences, pattern detection

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- OpenAI API key

### Installation

1. **Set up backend API key:**
   ```bash
   cd backend
   echo "OPENAI_API_KEY=sk-your-key-here" > .env
   echo "PORT=3001" >> .env
   ```

2. **Install dependencies:**
   ```bash
   # Frontend
   npm install
   
   # Backend
   cd backend
   npm install
   ```

3. **Run the app:**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend
   npm run dev
   ```

4. **Open browser:** http://localhost:3000

📖 **See [docs/guides/QUICK_RUN.md](./docs/guides/QUICK_RUN.md) for detailed instructions**

## 📁 Project Structure

```
Dual-KG/
├── src/                    # Frontend source
│   ├── AppObsidian.tsx    # Main app component
│   ├── components/        # React components
│   ├── panes/            # Workspace panes
│   ├── services/         # Business logic
│   ├── types/            # TypeScript types
│   └── utils/            # Utilities
│
├── backend/               # Backend server
│   ├── src/
│   │   ├── server.js     # Express server
│   │   ├── routes/       # API routes
│   │   └── services/    # Backend services
│   └── data/            # Data storage
│
├── docs/                 # Documentation
│   ├── guides/          # How-to guides
│   ├── architecture/    # Architecture docs
│   ├── development/     # Dev docs
│   └── troubleshooting/ # Fix guides
│
└── scripts/             # Shell scripts
```

## 🛠️ Tech Stack

- **Frontend:** React + TypeScript + Vite
- **3D Visualization:** Three.js + React Three Fiber
- **Backend:** Express.js + Node.js
- **LLM:** OpenAI API (GPT-4o-mini)
- **Storage:** JSON files (can migrate to SQLite)

## 📚 Documentation

**Complete documentation:** See [docs/README.md](./docs/README.md)

**Quick links:**
- [How to Run](./docs/guides/HOW_TO_RUN.md)
- [Architecture](./docs/architecture/ARCHITECTURE_ANALYSIS.md)
- [Troubleshooting](./docs/troubleshooting/)

## 🎮 Usage

1. **Start a conversation**: Type messages in the chat interface
2. **View markers**: See extracted markers appear in real-time
3. **Explore timeline**: Switch to timeline view to see conversation flow
4. **3D network**: Switch to 3D view to see domain graph with trajectory
5. **Load conversations**: Click "🔄 Load from Backend" to see saved conversations
6. **Switch views**: Press `Ctrl/Cmd + P` to open command palette

## 🔑 Keyboard Shortcuts

- `Ctrl/Cmd + P` - Open command palette
- Click tabs - Switch between panes
- Click × - Close a pane

## 🧪 Domain Knowledge Graph

The domain KG defines:
- **Roles**: Help Seeker, Expert, Peer, Skeptic, Caretaker
- **Stances**: Vulnerable, Defensive, Playful, Formal, Evaluative
- **Social Moves**: Self-Disclosure, Challenge, Boundary Setting, Agreement, Resistance
- **Emotions**: Anxious, Frustrated, Hopeful, Amused
- **Patterns**: Dependency, Resistance, Parent-Child Dynamic, Game Playing

## 🐛 Troubleshooting

**Backend won't start?**
- Check `backend/.env` exists with `OPENAI_API_KEY`
- Check port 3001 is free

**Frontend shows "Disconnected"?**
- Make sure backend is running
- Check browser console for errors

**See [docs/troubleshooting/](./docs/troubleshooting/) for more help**

## 📝 Development

**Scripts:**
- `npm run dev` - Start frontend dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

**Backend:**
- `cd backend && npm run dev` - Start backend with auto-reload

## 🗺️ Roadmap

See [docs/development/ROADMAP.md](./docs/development/ROADMAP.md) for planned features.

## 📄 License

Research use only.

---

**Built for DIS 2026 research on human-AI interaction archaeology**
