#!/bin/bash

# Quick script to process conversations via API
# Usage: ./process_conversations.sh [conversation_id1] [conversation_id2] ...

API_URL="http://localhost:3001"
DOMAIN_ID="interaction"

echo "🔍 Fetching available conversations..."
CONVERSATIONS=$(curl -s "${API_URL}/api/graph/conversations" | jq -r '.[0:5] | .[].conversationId' 2>/dev/null)

if [ -z "$CONVERSATIONS" ]; then
    echo "❌ No conversations found or API error"
    exit 1
fi

echo "📋 Found conversations:"
echo "$CONVERSATIONS" | nl

# If conversation IDs provided as arguments, use those
if [ $# -gt 0 ]; then
    CONV_IDS=("$@")
else
    # Otherwise, use first 3
    CONV_IDS=($(echo "$CONVERSATIONS" | head -3))
fi

echo ""
echo "⚡ Processing ${#CONV_IDS[@]} conversation(s)..."
echo ""

for CONV_ID in "${CONV_IDS[@]}"; do
    echo "Processing: $CONV_ID"
    
    RESPONSE=$(curl -s -X POST "${API_URL}/api/graph/conversation/${CONV_ID}/process" \
        -H "Content-Type: application/json" \
        -d "{\"domainId\": \"${DOMAIN_ID}\"}")
    
    SUCCESS=$(echo "$RESPONSE" | jq -r '.success // false' 2>/dev/null)
    MARKERS=$(echo "$RESPONSE" | jq -r '.markersCount // 0' 2>/dev/null)
    
    if [ "$SUCCESS" = "true" ]; then
        echo "  ✅ Success! Extracted $MARKERS markers"
    else
        ERROR=$(echo "$RESPONSE" | jq -r '.error // "Unknown error"' 2>/dev/null)
        echo "  ❌ Error: $ERROR"
    fi
    echo ""
done

echo "✅ Processing complete!"
echo ""
echo "🔍 Checking role emergence data..."
ROLE_COUNT=$(curl -s "${API_URL}/api/role-emergence/roles" | jq 'length' 2>/dev/null)
echo "Found $ROLE_COUNT roles in role emergence data"

