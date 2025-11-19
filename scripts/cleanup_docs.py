#!/usr/bin/env python3
"""
Documentation Cleanup Script
Moves redundant markdown files to archive and organizes remaining files
"""

import os
import shutil
from pathlib import Path

# Get project root
project_root = Path(__file__).parent.parent
os.chdir(project_root)

# Create directories
dirs = [
    "docs/archive",
    "docs/guides",
    "docs/architecture",
    "docs/development",
    "docs/troubleshooting",
    "docs/api"
]

for dir_path in dirs:
    os.makedirs(dir_path, exist_ok=True)
    print(f"✅ Created {dir_path}")

# Files to archive
files_to_archive = [
    # Duplicate run guides
    "QUICK_RUN.md",
    "QUICK_START.md",
    "QUICKSTART.md",
    "RUN_APP.md",
    "START_SERVERS.md",
    
    # Historical/status
    "BUILD_PROGRESS.md",
    "CLEANUP_COMPLETE.md",
    "CLEANUP_PLAN.md",
    "CODE_REVIEW.md",
    "ORGANIZATION_SUMMARY.md",
    "FRONTEND_MIGRATION_COMPLETE.md",
    "DUPLICATE_CONVERSATION_FIX.md",
    "FIXED_DATASET_LOADING.md",
    
    # Planning docs
    "ENHANCEMENT_PLAN.md",
    "IMPROVEMENT_PLAN.md",
    "UX_IMPROVEMENT_PLAN.md",
    "NEXT_STEPS.md",
    "WHAT_NEXT.md",
    "USER_FLOWS_ANALYSIS.md",
    
    # Visualization docs
    "VISUALIZATION_ENHANCEMENT_SUMMARY.md",
    "VISUALIZATION_IMPROVEMENTS.md",
    "ENHANCED_VISUALIZATION_PLAN.md",
    "VISUALIZATION_OPTIONS.md",
    "PARAMETRIC_STRUCTURE.md",
    
    # UI/workflow
    "OBSIDIAN_UI_PLAN.md",
    "CONVERSATION_WORKFLOW.md",
    "HOW_TO_GET_MORE_CONVERSATIONS.md",
    "GRAPH_VIEW_DATA_FLOW.md",
    "VIEW_TOGGLING_GUIDE.md",
    
    # Testing
    "QUICK_TEST.md",
    "TESTING_GUIDE.md",
    "TEST_WITH_COUNSEL_CHAT.md",
    "VERIFY.md",
    
    # Other
    "BUILD_SUMMARY.md",
    "OBSIDIAN_UI_IMPLEMENTATION.md",
    "DOCUMENTATION_CLEANUP.md",
]

# Files to organize
files_to_organize = {
    "docs/architecture": [
        "ARCHITECTURE_ANALYSIS.md",
        "BACKEND_MIGRATION_GUIDE.md",
    ],
    "docs/development": [
        "ROADMAP.md",
    ],
    "docs/guides": [
        "SETUP_GUIDE.md",
    ],
    "docs/troubleshooting": [
        "FIX_500_ERRORS.md",
        "KILL_PORT_3001.md",
        "WEBGL_FIX.md",
        "WHERE_FILES_STORED.md",
    ],
    "docs/api": [
        "OPENAI_MIGRATION.md",
    ],
}

# Move files to archive
archived = 0
for filename in files_to_archive:
    src = project_root / filename
    if src.exists():
        dst = project_root / "docs/archive" / filename
        shutil.move(str(src), str(dst))
        print(f"📦 Archived: {filename}")
        archived += 1
    else:
        print(f"⚠️  Not found: {filename}")

# Move files to organized locations
organized = 0
for target_dir, filenames in files_to_organize.items():
    for filename in filenames:
        src = project_root / filename
        if src.exists():
            dst = project_root / target_dir / filename
            shutil.move(str(src), str(dst))
            print(f"📁 Organized: {filename} → {target_dir}/")
            organized += 1
        else:
            print(f"⚠️  Not found: {filename}")

# Summary
print("\n" + "="*50)
print("📊 CLEANUP SUMMARY")
print("="*50)
print(f"✅ Archived: {archived} files")
print(f"✅ Organized: {organized} files")

# Count remaining root files
root_md_files = list(project_root.glob("*.md"))
print(f"\n📄 Remaining root .md files: {len(root_md_files)}")
if root_md_files:
    print("\nFiles in root:")
    for f in sorted(root_md_files):
        print(f"  - {f.name}")

print("\n✅ Cleanup complete!")
print("\n💡 Next steps:")
print("  1. Review docs/archive/ - extract any useful content")
print("  2. Update README.md with new file locations")
print("  3. Delete docs/archive/ after confirming nothing important was lost")

