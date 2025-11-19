#!/usr/bin/env python3
"""
Download ShareGPT Dataset directly from Hugging Face Hub
Uses huggingface_hub to download raw files

Usage: python3 scripts/downloadShareGPTDirect.py [limit]
"""

import json
import sys
import os
from pathlib import Path

try:
    from huggingface_hub import hf_hub_download, list_repo_files
except ImportError:
    print("❌ Error: 'huggingface_hub' library not found.")
    print("   Install it with: pip install huggingface_hub")
    sys.exit(1)

def download_sharegpt_direct(limit=1000):
    """Download ShareGPT dataset files directly"""
    print(f"\n🚀 Downloading ShareGPT Dataset (limit: {limit})\n")
    
    repo_id = "anon8231489123/ShareGPT_Vicuna_unfiltered"
    
    try:
        # List available files in the repo
        print("📋 Checking available files in repository...")
        files = list_repo_files(repo_id, repo_type="dataset")
        print(f"   Found {len(files)} files")
        for f in files[:10]:  # Show first 10
            print(f"     - {f}")
        if len(files) > 10:
            print(f"     ... and {len(files) - 10} more")
        
        # Look for JSON or Parquet files
        json_files = [f for f in files if f.endswith('.json')]
        parquet_files = [f for f in files if f.endswith('.parquet')]
        
        if json_files:
            print(f"\n📥 Found JSON files, downloading first one: {json_files[0]}")
            file_path = hf_hub_download(
                repo_id=repo_id,
                filename=json_files[0],
                repo_type="dataset"
            )
            return file_path, 'json'
        elif parquet_files:
            print(f"\n📥 Found Parquet files, downloading first one: {parquet_files[0]}")
            file_path = hf_hub_download(
                repo_id=repo_id,
                filename=parquet_files[0],
                repo_type="dataset"
            )
            return file_path, 'parquet'
        else:
            print("\n❌ No JSON or Parquet files found in repository")
            print("   Available files:", files)
            return None, None
            
    except Exception as e:
        print(f"❌ Error: {e}")
        print("\nTrying alternative dataset names...")
        
        # Try alternative dataset names
        alternatives = [
            "timdettmers/openassistant-guanaco",
            "OpenAssistant/oasst1",
            "WizardLM/WizardLM_evol_instruct_V2_196k"
        ]
        
        for alt_repo in alternatives:
            try:
                print(f"\n   Trying: {alt_repo}")
                files = list_repo_files(alt_repo, repo_type="dataset")
                json_files = [f for f in files if f.endswith('.json')]
                if json_files:
                    print(f"   ✓ Found JSON file: {json_files[0]}")
                    file_path = hf_hub_download(
                        repo_id=alt_repo,
                        filename=json_files[0],
                        repo_type="dataset"
                    )
                    return file_path, 'json', alt_repo
            except:
                continue
        
        raise Exception("Could not find downloadable dataset")

def convert_to_array(file_path, file_type, limit=None):
    """Convert downloaded file to JSON array format"""
    print(f"\n📝 Converting {file_type} file to JSON array...")
    
    if file_type == 'json':
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # Handle different JSON formats
        if isinstance(data, list):
            conversations = data
        elif isinstance(data, dict):
            # Try common keys
            for key in ['data', 'conversations', 'train', 'items']:
                if key in data and isinstance(data[key], list):
                    conversations = data[key]
                    break
            else:
                # If it's a dict with numeric keys, convert to list
                conversations = list(data.values()) if data else []
        else:
            conversations = []
        
        if limit:
            conversations = conversations[:limit]
        
        return conversations
    
    elif file_type == 'parquet':
        try:
            import pandas as pd
            df = pd.read_parquet(file_path)
            if limit:
                df = df.head(limit)
            # Convert to list of dicts
            conversations = df.to_dict('records')
            return conversations
        except ImportError:
            print("❌ Error: pandas required for Parquet files")
            print("   Install with: pip install pandas pyarrow")
            return None
    
    return None

def save_dataset(conversations, output_path):
    """Save conversations to JSON file"""
    output_dir = Path(output_path).parent
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Backup existing file
    if os.path.exists(output_path):
        backup_path = output_path.replace('.json', f'_backup_{int(__import__("time").time())}.json')
        import shutil
        shutil.copy2(output_path, backup_path)
        print(f"📦 Backed up existing dataset to: {backup_path}")
    
    print(f"\n💾 Saving {len(conversations)} conversations to: {output_path}")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(conversations, f, indent=2, ensure_ascii=False)
    
    file_size = os.path.getsize(output_path) / (1024 * 1024)
    print(f"✅ Saved successfully")
    print(f"   File size: {file_size:.2f} MB\n")

def main():
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 1000
    
    script_dir = Path(__file__).parent
    output_path = script_dir.parent / "data" / "sharegpt_dataset.json"
    
    try:
        # Download dataset
        result = download_sharegpt_direct(limit)
        if result[0] is None:
            print("❌ Could not download dataset")
            sys.exit(1)
        
        file_path, file_type = result[0], result[1]
        source_repo = result[2] if len(result) > 2 else "anon8231489123/ShareGPT_Vicuna_unfiltered"
        
        # Convert to array
        conversations = convert_to_array(file_path, file_type, limit)
        
        if not conversations:
            print("❌ Could not convert dataset")
            sys.exit(1)
        
        # Save
        save_dataset(conversations, str(output_path))
        
        print("🎉 Download complete!")
        print(f"   Source: {source_repo}")
        print(f"   Saved to: {output_path}")
        print("   The backend will automatically use this local file.\n")
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Download interrupted")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()

