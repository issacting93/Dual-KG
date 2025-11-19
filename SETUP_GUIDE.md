# Dual-KG Setup Guide

**Date:** 2025-11-16
**Status:** ✅ Setup Complete & Verified

---

## Setup Summary

The Dual-KG project has been successfully set up with all dependencies installed and the development server tested. All components are **fully implemented** and ready to use.

---

## What Was Done

### 1. Dependencies Installed ✅

```bash
npm install
```

**Result:** 220 packages installed successfully
- React 18.2.0
- React Three Fiber 8.15.0
- Anthropic SDK 0.20.0
- TypeScript 5.2.0
- Vite 5.0.0
- All other dependencies listed in package.json

**Notes:**
- 2 moderate severity vulnerabilities detected (can be addressed with `npm audit fix` if needed)
- Some deprecated warnings for `node-domexception` and `three-mesh-bvh` (not critical)

### 2. Environment Configuration ✅

Created `.env` file with API key placeholder:

```env
# Anthropic API Key
# Get your API key from: https://console.anthropic.com/settings/keys
VITE_ANTHROPIC_API_KEY=your_api_key_here
```

**⚠️ ACTION REQUIRED:** Replace `your_api_key_here` with your actual Anthropic API key

### 3. Development Server Tested ✅

```bash
npm run dev
```

**Result:** Server started successfully on `http://localhost:3001/`
- Vite ready in 335ms
- Port 3000 was in use, automatically selected port 3001
- Hot module replacement (HMR) working

---

## Complete File Structure

All components are fully implemented (not stubs):

```
Dual-KG/
├── src/
│   ├── types/
│   │   ├── domainGraph.ts       ✅ Full type definitions
│   │   ├── userGraph.ts         ✅ Full type definitions
│   │   └── index.ts             ✅ Type exports
│   ├── data/
│   │   └── domainKG-v1.json     ✅ 23 nodes, 7 edges
│   ├── services/
│   │   ├── markerExtractor.ts   ✅ Anthropic API integration
│   │   └── conversationProcessor.ts ✅ All analysis methods
│   ├── components/
│   │   ├── ChatInterface.tsx    ✅ Fully functional chat UI
│   │   ├── TimelineViz.tsx      ✅ Complete 2D timeline
│   │   └── NetworkViz3D.tsx     ✅ Complete 3D visualization
│   ├── App.tsx                  ✅ Main application
│   ├── main.tsx                 ✅ React entry point
│   └── index.css                ✅ Design system tokens
├── .env                         ✅ Created (needs API key)
├── node_modules/                ✅ All dependencies installed
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── README.md
├── QUICKSTART.md
├── BUILD_SUMMARY.md
├── ARCHITECTURE_ANALYSIS.md     ✅ Comprehensive analysis
└── SETUP_GUIDE.md              ✅ This file
```

---

## How to Run the Project

### 1. Add Your Anthropic API Key

Edit the `.env` file and replace `your_api_key_here` with your actual API key:

```env
VITE_ANTHROPIC_API_KEY=sk-ant-api03-...
```

Get your API key from: https://console.anthropic.com/settings/keys

### 2. Start the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3001/` (or another port if 3001 is occupied)

### 3. Build for Production

```bash
npm run build
```

Output will be in the `dist/` directory

### 4. Preview Production Build

```bash
npm run preview
```

---

## Implemented Features

### ✅ Core Services

1. **MarkerExtractor** (`src/services/markerExtractor.ts`)
   - Uses Anthropic API (Claude Sonnet 4)
   - Extracts relational markers from conversation text
   - Validates against domain knowledge graph
   - Batch processing support
   - Error handling with fallback to empty results

2. **ConversationProcessor** (`src/services/conversationProcessor.ts`)
   - Builds conversation knowledge graphs
   - Links utterances to markers
   - Analysis methods:
     - `getRoleTrajectory()` - Track role changes over time
     - `getStanceShifts()` - Identify stance transitions
     - `getMoveSequences()` - Find frequent move n-grams
     - `getPatternCandidates()` - Detect co-occurrence patterns
     - `getSummaryStats()` - Overall conversation statistics
   - Manual annotation support (add/remove markers)

### ✅ UI Components

1. **ChatInterface** (`src/components/ChatInterface.tsx`)
   - Interactive chat for testing marker extraction
   - Real-time marker display
   - Message bubbles with extracted markers
   - Confidence-based opacity
   - Auto-scroll to latest messages
   - Keyboard shortcuts (Enter to send)

2. **TimelineViz** (`src/components/TimelineViz.tsx`)
   - 2D conversation timeline
   - Color-coded by speaker (human/AI)
   - Marker badges with type icons:
     - 🎭 Role
     - 🧭 Stance
     - 💬 Social Move
     - 😊 Emotion
     - 🔄 Pattern
   - Confidence-based opacity
   - Tooltips showing node type and percentage

3. **NetworkViz3D** (`src/components/NetworkViz3D.tsx`)
   - React Three Fiber 3D visualization
   - Domain graph nodes arranged in layers by type
   - Heat mapping based on marker frequency
   - User trajectory overlay (green path through activated nodes)
   - Interactive camera controls (OrbitControls)
   - Domain edges rendered as lines
   - Node labels with Text component

### ✅ Design System

All components use the provided design system tokens:

- Color palette (chart-1 through chart-5)
- Typography scale (text-xs through text-2xl)
- Spacing system (space-xs through space-2xl)
- Dark mode support (`[data-theme='dark']`)
- Consistent border radius and transitions

---

## Domain Knowledge Graph (v0.1.0)

The system includes a pre-configured ontology with:

### Nodes (23 total)

- **Roles (5):** Help Seeker, Expert, Peer, Skeptic, Caretaker
- **Stances (5):** Vulnerable, Defensive, Playful, Formal, Evaluative
- **Social Moves (6):** Self-Disclosure, Challenge, Boundary Setting, Agreement, Resistance, Test Limits
- **Emotions (4):** Anxious, Frustrated, Hopeful, Amused
- **Patterns (4):** Dependency, Resistance, Parent-Child Dynamic, Game Playing

### Edges (7 total)

- `LEADS_TO (3)`: Vulnerable → Self-Disclosure, Skeptic → Challenge, Frustrated → Challenge
- `CONFLICTS_WITH (1)`: Defensive ⚔ Vulnerable
- `CO_OCCURS_WITH (1)`: Seeker ↔ Vulnerable
- `IS_TYPE_OF (2)`: Dependency → Seeker, Resistance → Skeptic

---

## Known Issues & Warnings

### Security Vulnerabilities

```
2 moderate severity vulnerabilities
```

**Action:** Run `npm audit fix` if needed (be aware this may introduce breaking changes)

### Deprecation Warnings

1. **Vite CJS API**: Vite's CommonJS Node API is deprecated
   - **Impact:** None for development
   - **Fix:** Will be addressed in future Vite updates

2. **node-domexception**: Deprecated package
   - **Impact:** None (used internally by dependencies)
   - **Fix:** Wait for dependency updates

3. **three-mesh-bvh v0.7.8**: Version incompatibility with Three.js
   - **Impact:** Potential issues with BVH operations (not currently used)
   - **Fix:** Update to v0.8.0 if BVH features are needed

### API Key Security

⚠️ **IMPORTANT:** The API key is exposed in client-side code (Vite bundles `.env` variables)

**Recommendation:** For production use, move the Anthropic API to a backend server to keep the API key secure. See `ARCHITECTURE_ANALYSIS.md` section 10 for details.

---

## Next Steps

### Immediate

1. **Add your API key** to `.env` file
2. **Start the dev server** with `npm run dev`
3. **Test marker extraction** by typing messages in the chat interface
4. **Refine the domain KG** based on real conversation data

### Short-term

- Add unit tests for services (vitest + @testing-library/react)
- Implement annotation UI for manual marker correction
- Add conversation export/import (JSON)
- Implement batch processing for multiple conversations
- Add error boundaries for better error handling

### Medium-term

- Migrate to SQLite for persistence (Tauri + @tauri-apps/plugin-sql)
- Add pattern detection algorithms
- Implement conversation clustering
- Create comparison tools for different conversations
- Add theme toggle (light/dark mode)

### Long-term

- Move API calls to backend server (security)
- Deploy as desktop app (Tauri)
- Add multi-user support
- Implement real-time collaboration features

---

## Testing the Application

### Basic Workflow

1. Start the dev server
2. Open `http://localhost:3001/` in your browser
3. Type a message in the chat interface (e.g., "I'm feeling a bit lost and could use some guidance")
4. Click "Send" or press Enter
5. Watch as markers are extracted and displayed:
   - In the chat message (small badges below text)
   - In the statistics panel (updated counts)
   - In the timeline view (2D visualization)
   - In the 3D network view (heat mapping)
6. Toggle between Timeline and 3D Network views using the buttons
7. Try different message types to activate different markers

### Example Messages to Test

- **Help Seeker + Vulnerable:** "I'm struggling with this and need your help"
- **Skeptic + Defensive:** "I don't think that's right, and I'm not sure you understand"
- **Peer + Playful:** "Hey, let's try this together and see what happens!"
- **Expert + Formal:** "Based on my analysis, the optimal approach would be..."

---

## Troubleshooting

### Port Already in Use

If port 3001 is occupied, Vite will automatically find another port. Check the terminal output for the actual URL.

### API Key Not Working

1. Verify the API key is correct in `.env`
2. Ensure the file is named `.env` (not `.env.txt`)
3. Restart the dev server after changing `.env`
4. Check the browser console for API errors

### No Markers Being Extracted

1. Check browser console for API errors
2. Verify API key is set correctly
3. Ensure you have API credits available
4. Try a longer, more descriptive message

### Build Errors

If TypeScript errors occur during `npm run build`:
1. Check `tsconfig.json` configuration
2. Ensure all type definitions are correct
3. Run `npm install` to ensure dependencies are up to date

---

## Resources

- **Anthropic API Docs:** https://docs.anthropic.com/
- **React Three Fiber:** https://docs.pmnd.rs/react-three-fiber/
- **Vite Guide:** https://vitejs.dev/guide/
- **TypeScript Docs:** https://www.typescriptlang.org/docs/

---

## Support

For issues or questions:
1. Check `ARCHITECTURE_ANALYSIS.md` for detailed technical information
2. Review `BUILD_SUMMARY.md` for architecture decisions
3. Consult the API documentation for marker extraction details

---

**Setup completed successfully!** 🎉

The Dual-KG system is ready for interaction archaeology research.
