# Lab Repository Fork & Student Profile Setup Guide

**Lab Repository**: [COPHEE Lab](https://github.com/vedantswain/cophee)  
**GitHub Username**: `issacting93`  
**Profile**: https://github.com/issacting93  
**Reviewer**: `vedantswain`

---

## 📋 Prerequisites

- [ ] GitHub account (`issacting93`)
- [ ] Git installed locally
- [ ] Your headshot image ready (400×400px, JPG or PNG)
- [ ] Your initials (for branch name and filename)

---

## 🚀 Step-by-Step Process

### Step 1: Fork the Repository

1. **Navigate to the COPHEE lab repository** on GitHub
   - **Repository URL**: https://github.com/vedantswain/cophee
   - This is the website for the COPHEE lab (Computing for Performance Health and Empathetic Experiences)

2. **Click the "Fork" button** in the top-right corner
   - This creates your own copy: `https://github.com/issacting93/cophee`

3. **Wait for fork to complete** (usually a few seconds)

---

### Step 2: Create a New Branch

1. **Go to your forked repository**: `https://github.com/issacting93/cophee`

2. **Click "Branches"** (or go to `https://github.com/issacting93/repo-name/branches`)

3. **Click "New branch"**

4. **Branch settings**:
   - **Source**: Select `dev` branch
   - **Branch name**: `new-student-<initials>`
     - Example: `new-student-zac` (if your initials are ZAC)
     - Example: `new-student-jd` (if your initials are JD)
   - **Click "Create new branch"**

---

### Step 3: Upload Your Headshot

1. **Navigate to**: `assets/images/people/` in your new branch

2. **Click "Add file"** → **"Upload files"**

3. **Drop or select your headshot image**

4. **Filename requirements**:
   - Format: `initials-lowercase-hyphens.jpg` or `.png`
   - Examples:
     - `zac.jpg`
     - `vds.jpg`
     - `jd.png`
   - ✅ Lowercase
   - ✅ Hyphens (no spaces)
   - ✅ No special characters

5. **Image specifications**:
   - **Size**: ~400×400 px (square aspect ratio)
   - **Format**: JPG or PNG
   - **Recommended**: Square crop, good lighting

6. **Commit**:
   - **Commit message**: `Add headshot for [your-name]`
   - **Commit directly to**: `new-student-<initials>` branch
   - **Click "Commit changes"**

---

### Step 4: Edit `people.yml`

1. **Navigate to**: `people.yml` in the repository root

2. **Click the pencil icon** (Edit) in the top-right

3. **Find the `students:` section**

4. **Add your entry** using this YAML template:

```yaml
- name: "Your Full Name"
  initials: "YOUR_INITIALS"
  image: "assets/images/people/your-initials.jpg"
  tenure: "current"  # Use "past" if you're a former student
  bio: "Your bio or research interests (optional)"
  website: "https://your-website.com"  # Optional
  email: "your.email@university.edu"  # Optional
  github: "issacting93"  # Optional
```

**Important**:
- ✅ Keep YAML indentation consistent (use spaces, not tabs)
- ✅ Follow the exact format of existing entries
- ✅ Set `tenure: "current"` for active students
- ✅ Set `tenure: "past"` for former students

5. **Commit**:
   - **Commit message**: `Add student profile for [your-name]`
   - **Commit directly to**: `new-student-<initials>` branch
   - **Click "Commit changes"**

---

### Step 5: Open a Pull Request

1. **Go to the main page of your fork**: `https://github.com/issacting93/repo-name`

2. **You should see a banner**: "new-student-<initials> had recent pushes"
   - **Click "Contribute"** → **"Open pull request"**

   OR

   **Click "Pull requests"** tab → **"New pull request"**

3. **Set the branches**:
   - **Base repository**: `vedantswain/cophee`
   - **Base**: `dev`
   - **Head repository**: `issacting93/cophee`
   - **Compare**: `new-student-<initials>`

4. **Review your changes**:
   - Should show:
     - ✅ New file: `assets/images/people/your-initials.jpg`
     - ✅ Modified: `people.yml` (with your entry)

5. **Fill out PR details**:
   - **Title**: `Add student profile: [Your Name]`
   - **Description**: 
     ```
     Adds student profile for [Your Name]
     
     - Added headshot image
     - Added entry to people.yml
     ```

6. **Assign reviewers**:
   - **Reviewers**: `vedantswain` (as specified in instructions)

7. **Click "Create pull request"**

---

## ✅ Checklist

Before submitting your PR, verify:

- [ ] Forked the repository
- [ ] Created branch `new-student-<initials>` from `dev`
- [ ] Uploaded headshot to `assets/images/people/`
- [ ] Headshot filename follows format (lowercase, hyphens)
- [ ] Added entry to `people.yml` under `students:`
- [ ] YAML formatting is correct (consistent indentation)
- [ ] Set `tenure: "current"` (or "past" if applicable)
- [ ] Opened PR with correct base/head branches
- [ ] Assigned reviewer: `vedantswain`
- [ ] PR description is clear

---

## 🐛 Common Issues & Fixes

### Issue: Can't find "Fork" button
**Fix**: Make sure you're logged into GitHub as `issacting93`

### Issue: Branch name already exists
**Fix**: Use a more specific name: `new-student-<initials>-<date>` or `new-student-<initials>-v2`

### Issue: YAML syntax error
**Fix**: 
- Check indentation (use spaces, not tabs)
- Ensure colons and dashes are correct
- Validate YAML online: https://www.yamllint.com/

### Issue: Image not showing
**Fix**:
- Check filename matches exactly (case-sensitive)
- Ensure image is in `assets/images/people/` directory
- Verify file extension (.jpg or .png)

### Issue: PR shows wrong branches
**Fix**: 
- Click "Edit" on the PR
- Change base/head branches manually
- Ensure base is `original-lab/repo-name` → `dev`
- Ensure head is `issacting93/repo-name` → `new-student-<initials>`

---

## 📝 Example YAML Entry

```yaml
students:
  - name: "John Doe"
    initials: "JD"
    image: "assets/images/people/jd.jpg"
    tenure: "current"
    bio: "Research interests in AI and human-computer interaction"
    website: "https://johndoe.com"
    email: "john.doe@university.edu"
    github: "johndoe"
  
  - name: "Your Name"
    initials: "YN"
    image: "assets/images/people/yn.jpg"
    tenure: "current"
    bio: "Your research interests here"
    github: "issacting93"
```

---

## 🔗 Quick Links

- **Main Lab Repo**: https://github.com/vedantswain/cophee
- **Your Fork**: https://github.com/issacting93/cophee (after forking)
- **Your Branch**: https://github.com/issacting93/cophee/tree/new-student-<initials>
- **Create PR**: https://github.com/vedantswain/cophee/compare/dev...issacting93:cophee:new-student-<initials>

---

## 📞 Need Help?

If you encounter issues:
1. Check the repository's `CONTRIBUTING.md` or `README.md`
2. Review existing student entries in `people.yml` for format reference
3. Check existing PRs to see examples
4. Contact the reviewer: `vedantswain` on GitHub

---

**Ready to start?** Begin with Step 1: Fork the repository!

**Note**: You'll need to provide the main lab repository URL to complete Step 1.

