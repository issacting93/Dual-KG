# Quick Fork Commands (Command Line Alternative)

If you prefer using Git command line instead of GitHub web interface:

---

## Prerequisites

```bash
# Make sure you have Git configured
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Make sure you have GitHub CLI installed (optional but helpful)
# brew install gh  # macOS
# gh auth login
```

---

## Step 1: Fork Repository (GitHub Web Required)

Forking must be done via GitHub web interface:
1. Go to the main lab repository
2. Click "Fork" button
3. Wait for fork to complete

---

## Step 2: Clone Your Fork

```bash
# Clone your fork
git clone https://github.com/issacting93/REPO_NAME.git
cd REPO_NAME

# Add upstream (original lab repo)
git remote add upstream https://github.com/lab-name/REPO_NAME.git

# Fetch all branches
git fetch upstream
```

---

## Step 3: Create New Branch

```bash
# Checkout dev branch
git checkout dev

# Pull latest changes
git pull upstream dev

# Create new branch from dev
git checkout -b new-student-<initials>

# Example:
# git checkout -b new-student-zac
```

---

## Step 4: Add Headshot

```bash
# Navigate to images directory
cd assets/images/people/

# Copy your headshot here
# Make sure filename is: your-initials.jpg (lowercase, hyphens)
# Example: cp ~/Downloads/my-photo.jpg zac.jpg

# Go back to repo root
cd ../../../../

# Stage the image
git add assets/images/people/your-initials.jpg

# Commit
git commit -m "Add headshot for [Your Name]"
```

---

## Step 5: Edit people.yml

```bash
# Edit people.yml (use your preferred editor)
# nano people.yml
# vim people.yml
# code people.yml  # VS Code

# Add your entry following the YAML template
# (See LAB_REPOSITORY_FORK_GUIDE.md for template)

# Stage and commit
git add people.yml
git commit -m "Add student profile for [Your Name]"
```

---

## Step 6: Push and Create PR

```bash
# Push your branch to your fork
git push origin new-student-<initials>

# Create PR using GitHub CLI (if installed)
gh pr create \
  --base dev \
  --head new-student-<initials> \
  --title "Add student profile: [Your Name]" \
  --body "Adds student profile for [Your Name]
  
- Added headshot image
- Added entry to people.yml" \
  --reviewer vedantswain

# OR manually create PR on GitHub:
# 1. Go to https://github.com/issacting93/REPO_NAME
# 2. Click "Compare & pull request"
# 3. Fill out PR details
# 4. Assign reviewer: vedantswain
```

---

## Alternative: All-in-One Script

Save this as `setup-student-profile.sh`:

```bash
#!/bin/bash

# Configuration
REPO_NAME="REPO_NAME"  # Replace with actual repo name
LAB_NAME="lab-name"    # Replace with actual lab name
YOUR_INITIALS="zac"    # Replace with your initials
YOUR_NAME="Your Name"  # Replace with your name

# Colors
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo "${GREEN}Step 1: Cloning your fork...${NC}"
git clone https://github.com/issacting93/${REPO_NAME}.git
cd ${REPO_NAME}

echo "${GREEN}Step 2: Setting up remotes...${NC}"
git remote add upstream https://github.com/${LAB_NAME}/${REPO_NAME}.git
git fetch upstream

echo "${GREEN}Step 3: Creating branch...${NC}"
git checkout -b new-student-${YOUR_INITIALS} upstream/dev

echo "${GREEN}Step 4: Ready to add files!${NC}"
echo "1. Copy your headshot to: assets/images/people/${YOUR_INITIALS}.jpg"
echo "2. Edit people.yml and add your entry"
echo "3. Run: git add assets/images/people/${YOUR_INITIALS}.jpg people.yml"
echo "4. Run: git commit -m 'Add student profile for ${YOUR_NAME}'"
echo "5. Run: git push origin new-student-${YOUR_INITIALS}"
echo "6. Create PR on GitHub or use: gh pr create --base dev --head new-student-${YOUR_INITIALS} --reviewer vedantswain"
```

Make it executable:
```bash
chmod +x setup-student-profile.sh
./setup-student-profile.sh
```

---

## Verify Your Changes

```bash
# Check what files changed
git status

# Review your commits
git log --oneline

# Verify YAML syntax (if you have yamllint)
yamllint people.yml

# Or use online validator: https://www.yamllint.com/
```

---

## Troubleshooting

### Issue: "Permission denied"
```bash
# Make sure you're authenticated with GitHub
gh auth login
# OR
git config --global credential.helper osxkeychain  # macOS
```

### Issue: "Branch already exists"
```bash
# Delete local branch and recreate
git branch -D new-student-<initials>
git checkout -b new-student-<initials> upstream/dev
```

### Issue: "Upstream changes"
```bash
# Update your branch with latest changes
git checkout new-student-<initials>
git pull upstream dev
git push origin new-student-<initials>
```

---

**Note**: Replace placeholders (`REPO_NAME`, `lab-name`, `<initials>`, etc.) with actual values!

