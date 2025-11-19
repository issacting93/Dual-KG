#!/bin/bash

# Dual-KG Project Organization Script
# Organizes documentation and scripts into proper folders

cd "$(dirname "$0")/.." || exit

echo "🗂️  Organizing Dual-KG project..."
echo ""

# Create directories
echo "Creating directory structure..."
mkdir -p docs/{guides,architecture,development,troubleshooting,api}
mkdir -p scripts

# Move guides
echo "Moving guides..."
mv HOW_TO_RUN.md docs/guides/ 2>/dev/null
mv QUICK_RUN.md docs/guides/ 2>/dev/null
mv QUICK_START.md docs/guides/ 2>/dev/null
mv QUICKSTART.md docs/guides/ 2>/dev/null
mv RUN_APP.md docs/guides/ 2>/dev/null
mv START_SERVERS.md docs/guides/ 2>/dev/null
mv VIEW_TOGGLING_GUIDE.md docs/guides/ 2>/dev/null
mv VERIFY.md docs/guides/ 2>/dev/null

# Move architecture docs
echo "Moving architecture docs..."
mv ARCHITECTURE_ANALYSIS.md docs/architecture/ 2>/dev/null
mv BUILD_SUMMARY.md docs/architecture/ 2>/dev/null
mv BACKEND_MIGRATION_GUIDE.md docs/architecture/ 2>/dev/null
mv FRONTEND_MIGRATION_COMPLETE.md docs/architecture/ 2>/dev/null
mv OBSIDIAN_UI_IMPLEMENTATION.md docs/architecture/ 2>/dev/null
mv OBSIDIAN_UI_PLAN.md docs/architecture/ 2>/dev/null

# Move development docs
echo "Moving development docs..."
mv BUILD_PROGRESS.md docs/development/ 2>/dev/null
mv ENHANCEMENT_PLAN.md docs/development/ 2>/dev/null
mv IMPROVEMENT_PLAN.md docs/development/ 2>/dev/null
mv NEXT_STEPS.md docs/development/ 2>/dev/null
mv ROADMAP.md docs/development/ 2>/dev/null
mv SETUP_GUIDE.md docs/development/ 2>/dev/null
mv WHAT_NEXT.md docs/development/ 2>/dev/null
mv ENHANCED_VISUALIZATION_PLAN.md docs/development/ 2>/dev/null
mv VISUALIZATION_ENHANCEMENT_SUMMARY.md docs/development/ 2>/dev/null
mv VISUALIZATION_IMPROVEMENTS.md docs/development/ 2>/dev/null
mv UX_IMPROVEMENT_PLAN.md docs/development/ 2>/dev/null
mv USER_FLOWS_ANALYSIS.md docs/development/ 2>/dev/null

# Move troubleshooting docs
echo "Moving troubleshooting docs..."
mv FIX_500_ERRORS.md docs/troubleshooting/ 2>/dev/null
mv FIXED_DATASET_LOADING.md docs/troubleshooting/ 2>/dev/null
mv KILL_PORT_3001.md docs/troubleshooting/ 2>/dev/null
mv WEBGL_FIX.md docs/troubleshooting/ 2>/dev/null
mv WHERE_FILES_STORED.md docs/troubleshooting/ 2>/dev/null

# Move API/docs
echo "Moving API docs..."
mv OPENAI_MIGRATION.md docs/api/ 2>/dev/null
mv TEST_WITH_COUNSEL_CHAT.md docs/api/ 2>/dev/null

# Move testing docs
echo "Moving testing docs..."
mv QUICK_TEST.md docs/development/ 2>/dev/null
mv TESTING_GUIDE.md docs/development/ 2>/dev/null

# Move scripts
echo "Moving scripts..."
mv start.sh scripts/ 2>/dev/null
mv verify.sh scripts/ 2>/dev/null
mv TEST_COUNSEL_CHAT.sh scripts/ 2>/dev/null

echo ""
echo "✅ Organization complete!"
echo ""
echo "New structure:"
echo "  docs/"
echo "    guides/        - How-to guides"
echo "    architecture/  - Architecture docs"
echo "    development/   - Development docs"
echo "    troubleshooting/ - Fix guides"
echo "    api/          - API docs"
echo "  scripts/        - Shell scripts"
echo ""

