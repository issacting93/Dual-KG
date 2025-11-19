# Multi-Domain Setup Guide

## 🎯 Overview

Dual-KG now supports **multiple domain configurations**, allowing you to analyze conversations using different ontologies and perspectives. Each domain has its own:
- Domain Knowledge Graph (ontology)
- Analysis focus
- Visualization styles
- Route/page

---

## 🚀 Available Domains

### 1. **Interaction Archaeology** (`/interaction` or `/`)
- **Focus**: Human-AI interaction patterns
- **Dimensions**: Role, Stance, SocialMove, Emotion, Pattern
- **Use Case**: Analyzing how humans interact with AI systems
- **Icon**: 🔬

### 2. **Emergent Social Roles** (`/social-roles`)
- **Focus**: Social roles that emerge from conversation patterns
- **Dimensions**: SocialRole, CommunicationStyle, GroupDynamic, InfluencePattern, RelationshipType
- **Use Case**: Discovering and analyzing social roles in group conversations
- **Icon**: 👥

---

## 🧭 Navigation

### Domain Switcher
A **Domain Switcher** bar appears at the top of the app, showing all available domains. Click any domain to switch:

```
[🔬 Interaction Archaeology] [👥 Emergent Social Roles]
```

### URL Routes
- `/` or `/interaction` → Interaction Archaeology
- `/social-roles` → Emergent Social Roles

---

## 📁 File Structure

```
src/
├── config/
│   └── domains.ts              # Domain configuration system
├── data/
│   ├── domainKG-v2.json        # Interaction domain KG
│   └── socialRolesDomainKG.json # Social roles domain KG
├── pages/
│   └── SocialRolesApp.tsx      # Social roles app page
├── App.tsx                     # Main router
└── AppObsidian.tsx             # Interaction archaeology app
```

---

## 🔧 Adding a New Domain

### Step 1: Create Domain KG
Create a new JSON file in `src/data/` following the `DomainGraph` schema:

```json
{
  "version": "0.1.0",
  "schema": {
    "nodeDimensions": ["YourDimension1", "YourDimension2"],
    "edgeTypes": ["YOUR_EDGE_TYPE"],
    "scales": {}
  },
  "nodes": [...],
  "edges": [...],
  "metadata": {
    "createdAt": "2025-01-18",
    "updatedAt": "2025-01-18",
    "description": "Your domain description"
  }
}
```

### Step 2: Register Domain
Add to `src/config/domains.ts`:

```typescript
import yourDomainKG from '../data/yourDomainKG.json';

export const DOMAINS: Record<string, DomainConfig> = {
  // ... existing domains
  yourDomain: {
    id: 'yourDomain',
    name: 'Your Domain Name',
    description: 'What this domain analyzes',
    domainGraph: yourDomainKG as DomainGraph,
    route: '/your-domain',
    icon: '🎯',
    color: '#YOUR_COLOR',
    focus: 'Your analysis focus'
  }
};
```

### Step 3: Create App Component (Optional)
If you need custom behavior, create `src/pages/YourDomainApp.tsx` (or reuse `AppObsidian.tsx`).

### Step 4: Add Route
Update `src/App.tsx`:

```typescript
<Route path="/your-domain" element={<YourDomainApp />} />
```

---

## 🎨 Domain Configuration

Each domain has:

```typescript
interface DomainConfig {
  id: string;              // Unique identifier
  name: string;            // Display name
  description: string;      // What it analyzes
  domainGraph: DomainGraph; // The ontology
  route: string;           // URL route
  icon: string;            // Emoji icon
  color: string;           // Theme color
  focus: string;           // Analysis focus
}
```

---

## 🔄 How It Works

1. **Domain Selection**: User clicks domain in switcher or navigates to route
2. **Route Change**: React Router updates the URL
3. **Component Load**: Appropriate app component loads with domain config
4. **Domain Graph**: Domain-specific KG is loaded
5. **Analysis**: All analysis uses the domain's ontology

---

## 💡 Use Cases

### Interaction Archaeology
- Research human-AI interaction patterns
- Analyze counseling conversations
- Study help-seeking behaviors
- Understand trust dynamics

### Emergent Social Roles
- Discover roles in group chats
- Analyze team dynamics
- Study communication patterns
- Identify leadership styles

---

## 🛠️ Technical Details

### Domain Isolation
- Each domain has its own KG
- Conversations can be analyzed with any domain
- Markers are domain-specific
- Visualizations adapt to domain dimensions

### Shared Infrastructure
- Same backend API
- Same conversation storage
- Same processing pipeline
- Same visualization components

### Domain-Specific Features
- Custom dimensions
- Custom edge types
- Custom color schemes
- Custom analysis focus

---

## 📝 Notes

- **Conversations are domain-agnostic**: The same conversation can be analyzed with different domains
- **Markers are domain-specific**: Markers extracted with one domain won't appear in another
- **Backend compatibility**: Backend needs to support domain-specific marker extraction (future enhancement)
- **URL persistence**: Bookmark specific domains using their routes

---

## 🚧 Future Enhancements

- [ ] Domain-specific backend endpoints
- [ ] Domain-specific marker extraction prompts
- [ ] Cross-domain comparison views
- [ ] Domain templates/generators
- [ ] Custom visualization per domain

---

**You now have a flexible, multi-domain analysis system!** 🎉

