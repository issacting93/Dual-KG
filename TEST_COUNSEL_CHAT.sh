#!/bin/bash

# Test script for Counsel Chat dataset

echo "🧪 Testing Dual-KG with Counsel Chat Dataset"
echo ""

# Check if backend is running
echo "Checking if backend is running..."
if curl -s http://localhost:3001/health > /dev/null; then
    echo "✓ Backend is running"
else
    echo "❌ Backend is not running!"
    echo "   Start it with: cd backend && npm run dev"
    exit 1
fi

echo ""
echo "Loading 10 conversations from Counsel Chat..."
echo "This may take a minute..."
echo ""

# Test the endpoint
curl -X POST http://localhost:3001/api/test/load-counsel-chat \
  -H "Content-Type: application/json" \
  -d '{"sampleSize": 10}' \
  | jq '.' 2>/dev/null || curl -X POST http://localhost:3001/api/test/load-counsel-chat \
  -H "Content-Type: application/json" \
  -d '{"sampleSize": 10}'

echo ""
echo ""
echo "✅ Done! Check backend/data/conversations/ for saved files"
echo "   You can import them using the '📤 Import Conversation' button in the app"

