#!/usr/bin/env python3
"""
Update color palette for domainKG-v2.json to match a cleaner, modern aesthetic.

- Organized by dimension with harmonious blues, warms, greens, and neutrals
- No accidental duplicate colors in a single palette
- Safe even if metadata.dimensions is missing or out of sync
"""

import json
from pathlib import Path
from collections import Counter

# --- Color Palettes ---------------------------------------------------------
# Tune these to match your visual system (e.g. Tailwind-like scales)
# Keep each dimension visually distinct but internally harmonious.

COLOR_PALETTES = {
    "Role": [
        "#0F766E",  # teal-700   - grounded, professional
        "#2563EB",  # blue-600   - clear, analytic
        "#4F46E5",  # indigo-600 - authoritative, structural
        "#0891B2",  # cyan-600   - exploratory, curious
        "#16A34A",  # green-600  - supportive, nurturing
        "#7C3AED",  # violet-600 - imaginative, creative
    ],
    "Stance": [
        "#DC2626",  # red-600    - confrontational / strong pushback
        "#EA580C",  # orange-600 - intense, expressive
        "#F97316",  # orange-500 - animated, reactive
        "#CA8A04",  # yellow-600 - cautious, guarded
        "#FACC15",  # yellow-400 - tentative, probing
        "#FB7185",  # rose-400   - vulnerable, exposed
    ],
    "SocialMove": [
        "#F59E0B",  # amber-500  - initiating / bids
        "#10B981",  # emerald-500- affiliative / cooperative
        "#22C55E",  # green-500  - supporting / aligning
        "#0EA5E9",  # sky-500    - exploring / wondering
        "#6366F1",  # indigo-500 - guiding / framing
        "#EC4899",  # pink-500   - playful / experimental
        "#A855F7",  # purple-500 - challenging / confronting
        "#2DD4BF",  # teal-400   - repairing / softening
    ],
    "Emotion": [
        "#F97316",  # warm concern / anxiety
        "#EF4444",  # anger / frustration
        "#3B82F6",  # hope / curiosity
        "#FACC15",  # joy / amusement
        "#8B5CF6",  # loneliness / introspection
        "#EC4899",  # excitement / overwhelm
        "#6B7280",  # greyed / numbed
    ],
    "Pattern": [
        "#020617",  # slate-950  - deep, entrenched pattern
        "#0F172A",  # slate-900  - rigid / structural
        "#1E293B",  # slate-800  - strong habitual loop
        "#334155",  # slate-700  - softer, background dynamic
        "#475569",  # slate-600  - ambiguous, shifting pattern
        "#64748B",  # slate-500  - lighter, emergent pattern
    ],
}

# ---------------------------------------------------------------------------

def update_colors(json_path: Path):
    """Update node colors based on their `dimension` field."""
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    # Track next color index and counts per dimension actually used
    color_indices = {dim: 0 for dim in COLOR_PALETTES.keys()}
    applied_counts = Counter()
    unknown_dimensions = Counter()

    nodes = data.get("nodes", [])
    for node in nodes:
        dimension = node.get("dimension")

        if not dimension:
            # No dimension assigned
            unknown_dimensions["<missing>"] += 1
            continue

        if dimension not in COLOR_PALETTES:
            # Dimension not mapped in palette
            unknown_dimensions[dimension] += 1
            continue

        palette = COLOR_PALETTES[dimension]
        if not palette:
            # Safeguard: empty palette for a known dimension
            unknown_dimensions[dimension] += 1
            continue

        idx = color_indices[dimension] % len(palette)
        color = palette[idx]
        node["color"] = color
        color_indices[dimension] += 1
        applied_counts[dimension] += 1

        print(f"✓ {node.get('label','<no label>'):30} "
              f"({dimension:12}) → {color}")

    # Write back
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    print(f"\n✅ Updated {len(nodes)} nodes in {json_path.name}")

    print("\nColor distribution (applied):")
    for dim in sorted(applied_counts.keys()):
        print(f"  {dim:12}: {applied_counts[dim]} nodes")

    if unknown_dimensions:
        print("\n⚠️  Nodes with missing or unmapped dimensions:")
        for dim, count in sorted(unknown_dimensions.items()):
            print(f"  {dim:12}: {count} nodes")

    # Best-effort: show original metadata if present
    metadata = data.get("metadata", {})
    dims_meta = metadata.get("dimensions")
    if dims_meta:
        print("\nMetadata dimensions (original):")
        for dim, count in dims_meta.items():
            print(f"  {dim:12}: {count} nodes")


if __name__ == "__main__":
    base_path = Path(__file__).parent.parent
    backend_path = base_path / "backend" / "data" / "domainKG-v2.json"
    frontend_path = base_path / "src" / "data" / "domainKG-v2.json"

    # Update backend file
    if backend_path.exists():
        print(f"🎨 Updating color palette in {backend_path}")
        print("=" * 60)
        update_colors(backend_path)
        print()

    # Update frontend file if it exists
    if frontend_path.exists():
        print(f"🎨 Updating color palette in {frontend_path}")
        print("=" * 60)
        update_colors(frontend_path)
