# COPHEE Lab: Student Entry Example

Based on the actual `_data/people.yml` file structure from [vedantswain/cophee](https://github.com/vedantswain/cophee).

---

## Current File Structure

The `_data/people.yml` file has three sections:
- `faculty:` - Lab faculty members
- `students:` - Current and past students
- `collaborators:` - External collaborators

---

## Student Entry Format

### Basic Format (Most Common)

```yaml
- name: "Your Full Name"
  link: https://github.com/issacting93  # or your website/LinkedIn
  role: "Your Role"
```

### With Image (Optional)

```yaml
- name: "Your Full Name"
  link: https://github.com/issacting93
  role: "Your Role"
  image: "assets/images/people/your-initials.jpg"
```

---

## Examples from Current File

### Example 1: Basic Entry
```yaml
- name: "Alex Jeon"
  link: https://www.linkedin.com/in/alexjyc/
  role: "Research Engineer"
```

### Example 2: With Website
```yaml
- name: "Olivia Wang"
  link: https://oliviawangdesign.com/
  role: "UX Design & Research Co-op"
```

### Example 3: With Personal Site
```yaml
- name: "Win Tongtawee"
  link: https://wintongtawee.dev/
  role: "Full Stack Developer Co-op"
```

### Example 4: Faculty (with image)
```yaml
- name: "Vedant Das Swain"
  link: https://www.vedantdasswain.com/
  role: "Assistant Professor"
  affiliation: "Tandon School of Engineering at NYU"
  image: assets/images/people/vds.jpg
```

---

## Your Entry Template

Replace the placeholders with your information:

```yaml
- name: "Your Full Name"
  link: https://github.com/issacting93  # or your personal website/LinkedIn
  role: "Your Role"  # e.g., "Research Assistant", "PhD Student", "Research Engineer"
```

**Optional fields** (if you want to add them):
```yaml
- name: "Your Full Name"
  link: https://github.com/issacting93
  role: "Your Role"
  image: "assets/images/people/your-initials.jpg"  # If you uploaded a headshot
  affiliation: "Your University"  # Optional
```

---

## Where to Add Your Entry

1. Open `_data/people.yml`
2. Find the `students:` section
3. Add your entry at the end of the list (before `collaborators:`)
4. Maintain consistent indentation (2 spaces)

**Before**:
```yaml
students:
- name: "Kimberly Do"
  link: https://kimberlytdo.github.io/
  role: "Research Associate"

collaborators:
```

**After** (with your entry):
```yaml
students:
- name: "Kimberly Do"
  link: https://kimberlytdo.github.io/
  role: "Research Associate"
- name: "Your Full Name"
  link: https://github.com/issacting93
  role: "Your Role"

collaborators:
```

---

## Common Roles Used

Based on existing entries:
- "Research Engineer"
- "Research Assistant"
- "UX Design & Research Co-op"
- "Full Stack Developer Co-op"
- "Khoury Research Apprentice"
- "Research Associate"
- "PhD Student" (if applicable)
- "Master's Student" (if applicable)

---

## Image Guidelines (Optional)

If you want to add a headshot:

1. **Upload to**: `assets/images/people/your-initials.jpg`
2. **Format**: JPG or PNG
3. **Size**: ~400×400px (square aspect ratio recommended)
4. **Filename**: Lowercase, hyphens, no spaces
   - ✅ `zac.jpg`
   - ✅ `vds.jpg`
   - ❌ `Zac.jpg` (uppercase)
   - ❌ `zac smith.jpg` (spaces)

5. **Add to YAML**:
   ```yaml
   - name: "Your Full Name"
     link: https://github.com/issacting93
     role: "Your Role"
     image: "assets/images/people/your-initials.jpg"
   ```

**Note**: Currently, only faculty have images. Students can add images if they want, but it's optional.

---

## YAML Formatting Tips

- ✅ Use **2 spaces** for indentation (not tabs)
- ✅ Use **dashes** (`-`) for list items
- ✅ Use **colons** (`:`) after keys
- ✅ **Quotes** around URLs and paths (recommended)
- ✅ Keep **consistent spacing** with existing entries

---

## Quick Checklist

- [ ] Entry added to `students:` section
- [ ] Format matches existing entries
- [ ] Indentation is correct (2 spaces)
- [ ] Link is valid (test it!)
- [ ] Role is appropriate
- [ ] Image uploaded (if adding one)
- [ ] Image path matches filename

---

**Ready?** Add your entry to `_data/people.yml`! 🚀

