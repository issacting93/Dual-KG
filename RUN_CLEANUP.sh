#!/bin/bash
# Documentation Cleanup - Run this script

cd "$(dirname "$0")" || exit

echo "🧹 Starting documentation cleanup..."
echo ""

# Create directories
mkdir -p docs/{archive,guides,architecture,development,troubleshooting,api}

# Archive redundant files
echo "📦 Archiving redundant files..."

# Duplicate run guides
[ -f QUICK_RUN.md ] && mv QUICK_RUN.md docs/archive/ && echo "  ✓ QUICK_RUN.md"
[ -f QUICK_START.md ] && mv QUICK_START.md docs/archive/ && echo "  ✓ QUICK_START.md"
[ -f QUICKSTART.md ] && mv QUICKSTART.md docs/archive/ && echo "  ✓ QUICKSTART.md"
[ -f RUN_APP.md ] && mv RUN_APP.md docs/archive/ && echo "  ✓ RUN_APP.md"
[ -f START_SERVERS.md ] && mv START_SERVERS.md docs/archive/ && echo "  ✓ START_SERVERS.md"

# Historical files
[ -f BUILD_PROGRESS.md ] && mv BUILD_PROGRESS.md docs/archive/ && echo "  ✓ BUILD_PROGRESS.md"
[ -f CLEANUP_COMPLETE.md ] && mv CLEANUP_COMPLETE.md docs/archive/ && echo "  ✓ CLEANUP_COMPLETE.md"
[ -f CLEANUP_PLAN.md ] && mv CLEANUP_PLAN.md docs/archive/ && echo "  ✓ CLEANUP_PLAN.md"
[ -f CODE_REVIEW.md ] && mv CODE_REVIEW.md docs/archive/ && echo "  ✓ CODE_REVIEW.md"
[ -f ORGANIZATION_SUMMARY.md ] && mv ORGANIZATION_SUMMARY.md docs/archive/ && echo "  ✓ ORGANIZATION_SUMMARY.md"
[ -f FRONTEND_MIGRATION_COMPLETE.md ] && mv FRONTEND_MIGRATION_COMPLETE.md docs/archive/ && echo "  ✓ FRONTEND_MIGRATION_COMPLETE.md"
[ -f DUPLICATE_CONVERSATION_FIX.md ] && mv DUPLICATE_CONVERSATION_FIX.md docs/archive/ && echo "  ✓ DUPLICATE_CONVERSATION_FIX.md"
[ -f FIXED_DATASET_LOADING.md ] && mv FIXED_DATASET_LOADING.md docs/archive/ && echo "  ✓ FIXED_DATASET_LOADING.md"

# Planning docs
[ -f ENHANCEMENT_PLAN.md ] && mv ENHANCEMENT_PLAN.md docs/archive/ && echo "  ✓ ENHANCEMENT_PLAN.md"
[ -f IMPROVEMENT_PLAN.md ] && mv IMPROVEMENT_PLAN.md docs/archive/ && echo "  ✓ IMPROVEMENT_PLAN.md"
[ -f UX_IMPROVEMENT_PLAN.md ] && mv UX_IMPROVEMENT_PLAN.md docs/archive/ && echo "  ✓ UX_IMPROVEMENT_PLAN.md"
[ -f NEXT_STEPS.md ] && mv NEXT_STEPS.md docs/archive/ && echo "  ✓ NEXT_STEPS.md"
[ -f WHAT_NEXT.md ] && mv WHAT_NEXT.md docs/archive/ && echo "  ✓ WHAT_NEXT.md"
[ -f USER_FLOWS_ANALYSIS.md ] && mv USER_FLOWS_ANALYSIS.md docs/archive/ && echo "  ✓ USER_FLOWS_ANALYSIS.md"

# Visualization docs
[ -f VISUALIZATION_ENHANCEMENT_SUMMARY.md ] && mv VISUALIZATION_ENHANCEMENT_SUMMARY.md docs/archive/ && echo "  ✓ VISUALIZATION_ENHANCEMENT_SUMMARY.md"
[ -f VISUALIZATION_IMPROVEMENTS.md ] && mv VISUALIZATION_IMPROVEMENTS.md docs/archive/ && echo "  ✓ VISUALIZATION_IMPROVEMENTS.md"
[ -f ENHANCED_VISUALIZATION_PLAN.md ] && mv ENHANCED_VISUALIZATION_PLAN.md docs/archive/ && echo "  ✓ ENHANCED_VISUALIZATION_PLAN.md"
[ -f VISUALIZATION_OPTIONS.md ] && mv VISUALIZATION_OPTIONS.md docs/archive/ && echo "  ✓ VISUALIZATION_OPTIONS.md"
[ -f PARAMETRIC_STRUCTURE.md ] && mv PARAMETRIC_STRUCTURE.md docs/archive/ && echo "  ✓ PARAMETRIC_STRUCTURE.md"

# UI/workflow docs
[ -f OBSIDIAN_UI_PLAN.md ] && mv OBSIDIAN_UI_PLAN.md docs/archive/ && echo "  ✓ OBSIDIAN_UI_PLAN.md"
[ -f CONVERSATION_WORKFLOW.md ] && mv CONVERSATION_WORKFLOW.md docs/archive/ && echo "  ✓ CONVERSATION_WORKFLOW.md"
[ -f HOW_TO_GET_MORE_CONVERSATIONS.md ] && mv HOW_TO_GET_MORE_CONVERSATIONS.md docs/archive/ && echo "  ✓ HOW_TO_GET_MORE_CONVERSATIONS.md"
[ -f GRAPH_VIEW_DATA_FLOW.md ] && mv GRAPH_VIEW_DATA_FLOW.md docs/archive/ && echo "  ✓ GRAPH_VIEW_DATA_FLOW.md"
[ -f VIEW_TOGGLING_GUIDE.md ] && mv VIEW_TOGGLING_GUIDE.md docs/archive/ && echo "  ✓ VIEW_TOGGLING_GUIDE.md"

# Testing docs
[ -f QUICK_TEST.md ] && mv QUICK_TEST.md docs/archive/ && echo "  ✓ QUICK_TEST.md"
[ -f TESTING_GUIDE.md ] && mv TESTING_GUIDE.md docs/archive/ && echo "  ✓ TESTING_GUIDE.md"
[ -f TEST_WITH_COUNSEL_CHAT.md ] && mv TEST_WITH_COUNSEL_CHAT.md docs/archive/ && echo "  ✓ TEST_WITH_COUNSEL_CHAT.md"
[ -f VERIFY.md ] && mv VERIFY.md docs/archive/ && echo "  ✓ VERIFY.md"

# Other
[ -f BUILD_SUMMARY.md ] && mv BUILD_SUMMARY.md docs/archive/ && echo "  ✓ BUILD_SUMMARY.md"
[ -f OBSIDIAN_UI_IMPLEMENTATION.md ] && mv OBSIDIAN_UI_IMPLEMENTATION.md docs/archive/ && echo "  ✓ OBSIDIAN_UI_IMPLEMENTATION.md"
[ -f DOCUMENTATION_CLEANUP.md ] && mv DOCUMENTATION_CLEANUP.md docs/archive/ && echo "  ✓ DOCUMENTATION_CLEANUP.md"
[ -f CLEANUP_NOW.md ] && mv CLEANUP_NOW.md docs/archive/ && echo "  ✓ CLEANUP_NOW.md"

# Organize remaining files
echo ""
echo "📁 Organizing remaining files..."

[ -f ARCHITECTURE_ANALYSIS.md ] && mv ARCHITECTURE_ANALYSIS.md docs/architecture/ && echo "  ✓ ARCHITECTURE_ANALYSIS.md → docs/architecture/"
[ -f BACKEND_MIGRATION_GUIDE.md ] && mv BACKEND_MIGRATION_GUIDE.md docs/architecture/ && echo "  ✓ BACKEND_MIGRATION_GUIDE.md → docs/architecture/"
[ -f ROADMAP.md ] && mv ROADMAP.md docs/development/ && echo "  ✓ ROADMAP.md → docs/development/"
[ -f SETUP_GUIDE.md ] && mv SETUP_GUIDE.md docs/guides/ && echo "  ✓ SETUP_GUIDE.md → docs/guides/"
[ -f FIX_500_ERRORS.md ] && mv FIX_500_ERRORS.md docs/troubleshooting/ && echo "  ✓ FIX_500_ERRORS.md → docs/troubleshooting/"
[ -f KILL_PORT_3001.md ] && mv KILL_PORT_3001.md docs/troubleshooting/ && echo "  ✓ KILL_PORT_3001.md → docs/troubleshooting/"
[ -f WEBGL_FIX.md ] && mv WEBGL_FIX.md docs/troubleshooting/ && echo "  ✓ WEBGL_FIX.md → docs/troubleshooting/"
[ -f WHERE_FILES_STORED.md ] && mv WHERE_FILES_STORED.md docs/troubleshooting/ && echo "  ✓ WHERE_FILES_STORED.md → docs/troubleshooting/"
[ -f OPENAI_MIGRATION.md ] && mv OPENAI_MIGRATION.md docs/api/ && echo "  ✓ OPENAI_MIGRATION.md → docs/api/"

echo ""
echo "✅ Cleanup complete!"
echo ""
echo "📊 Summary:"
echo "  Root .md files: $(ls -1 *.md 2>/dev/null | wc -l | tr -d ' ')"
echo "  Archived: $(ls -1 docs/archive/*.md 2>/dev/null | wc -l | tr -d ' ')"
echo ""
echo "Remaining root files:"
ls -1 *.md 2>/dev/null | sed 's/^/  - /'

