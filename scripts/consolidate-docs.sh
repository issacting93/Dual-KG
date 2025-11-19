#!/bin/bash

# Documentation Consolidation Script
# Consolidates redundant markdown files

cd "$(dirname "$0")/.." || exit

echo "📚 Consolidating documentation..."
echo ""

# Create consolidated docs directory structure
mkdir -p docs/{guides,architecture,development,troubleshooting,api,archive}

echo "✅ Directory structure created"
echo ""

# Archive old files instead of deleting (safer)
echo "📦 Archiving redundant files..."

# Archive duplicate "how to run" guides
mv QUICK_RUN.md docs/archive/ 2>/dev/null
mv QUICK_START.md docs/archive/ 2>/dev/null
mv QUICKSTART.md docs/archive/ 2>/dev/null
mv RUN_APP.md docs/archive/ 2>/dev/null
mv START_SERVERS.md docs/archive/ 2>/dev/null

# Archive status/historical files
mv BUILD_PROGRESS.md docs/archive/ 2>/dev/null
mv CLEANUP_COMPLETE.md docs/archive/ 2>/dev/null
mv CLEANUP_PLAN.md docs/archive/ 2>/dev/null
mv CODE_REVIEW.md docs/archive/ 2>/dev/null
mv ORGANIZATION_SUMMARY.md docs/archive/ 2>/dev/null
mv FRONTEND_MIGRATION_COMPLETE.md docs/archive/ 2>/dev/null
mv DUPLICATE_CONVERSATION_FIX.md docs/archive/ 2>/dev/null
mv FIXED_DATASET_LOADING.md docs/archive/ 2>/dev/null

# Archive redundant planning docs
mv ENHANCEMENT_PLAN.md docs/archive/ 2>/dev/null
mv IMPROVEMENT_PLAN.md docs/archive/ 2>/dev/null
mv UX_IMPROVEMENT_PLAN.md docs/archive/ 2>/dev/null
mv NEXT_STEPS.md docs/archive/ 2>/dev/null
mv WHAT_NEXT.md docs/archive/ 2>/dev/null
mv USER_FLOWS_ANALYSIS.md docs/archive/ 2>/dev/null

# Archive redundant visualization docs
mv VISUALIZATION_ENHANCEMENT_SUMMARY.md docs/archive/ 2>/dev/null
mv VISUALIZATION_IMPROVEMENTS.md docs/archive/ 2>/dev/null
mv ENHANCED_VISUALIZATION_PLAN.md docs/archive/ 2>/dev/null
mv VISUALIZATION_OPTIONS.md docs/archive/ 2>/dev/null
mv PARAMETRIC_STRUCTURE.md docs/archive/ 2>/dev/null

# Archive redundant UI docs
mv OBSIDIAN_UI_PLAN.md docs/archive/ 2>/dev/null

# Archive redundant workflow docs
mv CONVERSATION_WORKFLOW.md docs/archive/ 2>/dev/null
mv HOW_TO_GET_MORE_CONVERSATIONS.md docs/archive/ 2>/dev/null
mv GRAPH_VIEW_DATA_FLOW.md docs/archive/ 2>/dev/null
mv VIEW_TOGGLING_GUIDE.md docs/archive/ 2>/dev/null

# Archive testing docs
mv QUICK_TEST.md docs/archive/ 2>/dev/null
mv TESTING_GUIDE.md docs/archive/ 2>/dev/null
mv TEST_WITH_COUNSEL_CHAT.md docs/archive/ 2>/dev/null
mv VERIFY.md docs/archive/ 2>/dev/null

# Move remaining useful files to proper locations
echo "📁 Organizing remaining files..."

# Move architecture docs
mv ARCHITECTURE_ANALYSIS.md docs/architecture/ 2>/dev/null
mv BUILD_SUMMARY.md docs/archive/ 2>/dev/null  # Archive, extract useful parts first
mv BACKEND_MIGRATION_GUIDE.md docs/architecture/ 2>/dev/null
mv OBSIDIAN_UI_IMPLEMENTATION.md docs/archive/ 2>/dev/null  # Archive if migration complete

# Move development docs
mv ROADMAP.md docs/development/ 2>/dev/null
mv SETUP_GUIDE.md docs/guides/ 2>/dev/null

# Move troubleshooting docs
mv FIX_500_ERRORS.md docs/troubleshooting/ 2>/dev/null
mv KILL_PORT_3001.md docs/troubleshooting/ 2>/dev/null
mv WEBGL_FIX.md docs/troubleshooting/ 2>/dev/null
mv WHERE_FILES_STORED.md docs/troubleshooting/ 2>/dev/null

# Move API docs
mv OPENAI_MIGRATION.md docs/api/ 2>/dev/null

# Keep in root (reference docs)
# - README.md (main)
# - HOW_TO_RUN.md (will be consolidated)
# - DOMAIN_KG_V2_UPGRADE.md (reference)
# - LAYOUT_SYSTEM.md (reference)
# - PANTHEON_LAYER_INSPIRATION.md (reference, if still useful)

echo ""
echo "✅ Documentation consolidated!"
echo ""
echo "📊 Summary:"
echo "  - Archived files: docs/archive/"
echo "  - Organized files: docs/{guides,architecture,development,troubleshooting,api}/"
echo "  - Root files: Keep essential reference docs"
echo ""
echo "⚠️  Next steps:"
echo "  1. Review docs/archive/ - extract any useful content"
echo "  2. Create consolidated GETTING_STARTED.md from HOW_TO_RUN.md + archived guides"
echo "  3. Create consolidated TROUBLESHOOTING.md from all fix guides"
echo "  4. Update README.md with new structure"
echo "  5. Delete docs/archive/ after confirming nothing important was lost"

