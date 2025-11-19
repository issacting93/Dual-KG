# Backend Scripts

Utility scripts for the Dual-KG backend.

---

## 📥 Preload Dataset

**Preloads the Counsel Chat dataset locally for faster access**

### Usage

```bash
cd backend
npm run preload-dataset
```

Or directly:

```bash
node scripts/preloadDataset.js
```

### What it does

1. Fetches the full Counsel Chat dataset from Hugging Face API
2. Downloads all conversations (up to ~2,780)
3. Saves to `backend/data/counselchat_dataset.json`
4. Backend will use this local file instead of API calls

### Benefits

- ✅ **Faster access** - No API calls needed
- ✅ **Offline capable** - Works without internet
- ✅ **Full dataset** - Gets all conversations, not just first 100
- ✅ **Consistent** - Same data every time

### File Location

```
backend/data/counselchat_dataset.json
```

### File Size

Approximately 5-10 MB (depending on dataset size)

---

## 🔄 After Preloading

Once the dataset is preloaded, the backend will automatically:
- Use the local file instead of API
- Load all conversations (not just first 100)
- Work faster and more reliably

---

**Run this once to cache the dataset locally!** 🚀

