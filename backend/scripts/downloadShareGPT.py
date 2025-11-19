#!/usr/bin/env python3
"""
Download ShareGPT Dataset from Hugging Face
Downloads and saves the dataset locally as a JSON array

Usage: python3 scripts/downloadShareGPT.py [limit]
  limit: Number of conversations to download (default: 1000)
"""

import json
import sys
import os
from pathlib import Path

# Try to import datasets library
try:
    from datasets import load_dataset
except ImportError:
    print("❌ Error: 'datasets' library not found.")
    print("   Install it with: pip install datasets")
    sys.exit(1)

def download_sharegpt(limit=1000):
    """Download ShareGPT dataset from Hugging Face"""
    print(f"\n🚀 Downloading ShareGPT Dataset (limit: {limit})\n")
    print("   This may take a while depending on your connection...\n")
    
    try:
        # Load dataset from Hugging Face
        # Using streaming=False to get all data at once (for small samples)
        # For larger datasets, you might want streaming=True
        print("📥 Loading dataset from Hugging Face...")
        dataset = load_dataset(
            "anon8231489123/ShareGPT_Vicuna_unfiltered",
            split=f"train[:{limit}]" if limit else "train",
            trust_remote_code=True
        )
        
        print(f"✓ Loaded dataset with {len(dataset)} conversations\n")
        
        # Convert to list of dictionaries
        print("📝 Converting to JSON format...")
        conversations = []
        for i, item in enumerate(dataset):
            conversations.append(item)
            if (i + 1) % 100 == 0:
                print(f"   Processed {i + 1}/{len(dataset)} conversations...")
        
        print(f"✓ Converted {len(conversations)} conversations\n")
        
        return conversations
        
    except Exception as e:
        print(f"❌ Error loading dataset: {e}")
        print("\nPossible issues:")
        print("  - Dataset name may have changed")
        print("  - Network connection issue")
        print("  - Hugging Face authentication required")
        raise

def save_dataset(conversations, output_path):
    """Save conversations to JSON file"""
    output_dir = Path(output_path).parent
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Backup existing file if it exists
    if os.path.exists(output_path):
        backup_path = output_path.replace('.json', f'_backup_{int(__import__("time").time())}.json')
        import shutil
        shutil.copy2(output_path, backup_path)
        print(f"📦 Backed up existing dataset to: {backup_path}")
    
    # Save as JSON array
    print(f"\n💾 Saving to: {output_path}")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(conversations, f, indent=2, ensure_ascii=False)
    
    file_size = os.path.getsize(output_path) / (1024 * 1024)
    print(f"✅ Saved {len(conversations)} conversations")
    print(f"   File size: {file_size:.2f} MB\n")

def main():
    # Get limit from command line
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 1000
    
    if limit > 10000:
        print("⚠️  Warning: Large limits may take a very long time and use significant disk space.")
        print("   Recommended maximum: 10,000 conversations\n")
        response = input("Continue anyway? (y/N): ")
        if response.lower() != 'y':
            print("Cancelled.")
            sys.exit(0)
    
    # Determine output path
    script_dir = Path(__file__).parent
    output_path = script_dir.parent / "data" / "sharegpt_dataset.json"
    
    try:
        # Download dataset
        conversations = download_sharegpt(limit)
        
        if len(conversations) == 0:
            print("❌ No conversations downloaded.")
            sys.exit(1)
        
        # Save dataset
        save_dataset(conversations, str(output_path))
        
        print("🎉 Download complete!")
        print(f"   Dataset is now available at: {output_path}")
        print("   The backend will automatically use this local file.\n")
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Download interrupted by user.")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

