# COPHEE Lab: Quick Fork & Student Profile Setup

**Repository**: [vedantswain/cophee](https://github.com/vedantswain/cophee)  
**Your GitHub**: [issacting93](https://github.com/issacting93)  
**Reviewer**: `vedantswain`

---

## 🚀 Quick Steps

### 1. Fork Repository
👉 **https://github.com/vedantswain/cophee** → Click "Fork"

### 2. Create Branch
- Go to: https://github.com/issacting93/cophee
- Branches → New branch
- Source: `dev`
- Name: `new-student-<your-initials>`
  - Example: `new-student-zac`

### 3. Upload Headshot
- Navigate to: `assets/images/people/`
- Add file → Upload files
- Filename: `your-initials.jpg` (lowercase, hyphens)
  - Example: `zac.jpg`
- Size: ~400×400px (square)
- Commit to: `new-student-<your-initials>`

### 4. Edit `people.yml`
- Open: `_data/people.yml` (Jekyll data file)
- Click Edit (pencil icon)
- Add your entry under `students:` section:

```yaml
- name: "Your Full Name"
  link: https://github.com/issacting93  # or your personal website
  role: "Your Role"  # e.g., "Research Assistant", "PhD Student", etc.
  image: "assets/images/people/your-initials.jpg"  # Optional - add if you uploaded image
```

**Note**: Current student entries use this format:
- `name:` - Your full name
- `link:` - Your website/LinkedIn/GitHub profile
- `role:` - Your role in the lab
- `image:` - Optional (only faculty currently have images)

**Example from existing entries**:
```yaml
- name: "Alex Jeon"
  link: https://www.linkedin.com/in/alexjyc/
  role: "Research Engineer"
```

- Commit to: `new-student-<your-initials>`

### 5. Open Pull Request
- Go to: https://github.com/issacting93/cophee
- Click "Contribute" → "Open pull request"
- **Base**: `vedantswain/cophee` → `dev`
- **Head**: `issacting93/cophee` → `new-student-<your-initials>`
- **Reviewer**: `vedantswain`
- **Title**: `Add student profile: [Your Name]`

---

## 📋 Checklist

- [ ] Forked https://github.com/vedantswain/cophee
- [ ] Created branch `new-student-<initials>` from `dev`
- [ ] Uploaded headshot to `assets/images/people/`
- [ ] Added entry to `_data/people.yml`
- [ ] Opened PR with correct branches
- [ ] Assigned reviewer: `vedantswain`

---

## 🔍 Finding the Right Files

**File Locations**:
- ✅ `people.yml` is in: `_data/people.yml`
- ✅ Images go in: `assets/images/people/` (create this directory if it doesn't exist)

**To verify structure**:
1. Go to: https://github.com/vedantswain/cophee/tree/main/_data
2. Check `people.yml` for existing student entries
3. Check `assets/images/` for the `people/` subdirectory

---

## 🔗 Direct Links

- **Main Repo**: https://github.com/vedantswain/cophee
- **Your Fork** (after forking): https://github.com/issacting93/cophee
- **Create PR**: https://github.com/vedantswain/cophee/compare/dev...issacting93:cophee:new-student-<initials>

---

## 📝 Notes

- This is a **Jekyll-based website** (uses `_data/`, `_config.yml`, `_includes/`, etc.)
- The lab works on **"Computing for Performance Health and Empathetic Experiences"**
- Make sure to follow the existing YAML format in the file
- Check existing student entries for reference

---

**Ready?** Start with Step 1: Fork the repository! 🚀

