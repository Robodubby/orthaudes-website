#!/bin/bash
# Slice the Seedance master video into three scroll-scrub frame sequences.
# Usage: slice_frames.sh <master.mp4> <cut1_seconds> <cut2_seconds>
set -euo pipefail

SRC="$1"; CUT1="$2"; CUT2="$3"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FRAMES="$ROOT/assets/frames"
FPS=24
WIDTH=1600
QUALITY=3

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")

rm -rf "$FRAMES/hero" "$FRAMES/orchestration" "$FRAMES/scale"
mkdir -p "$FRAMES/hero" "$FRAMES/orchestration" "$FRAMES/scale"

slice () { # name start end
  local name="$1" start="$2" end="$3"
  ffmpeg -v error -ss "$start" -to "$end" -i "$SRC" \
    -vf "fps=$FPS,scale=$WIDTH:-2" -q:v $QUALITY \
    "$FRAMES/$name/f_%04d.jpg"
}

slice hero 0 "$CUT1"
slice orchestration "$CUT1" "$CUT2"
slice scale "$CUT2" "$DUR"

python3 - "$FRAMES" <<'EOF'
import json, os, sys
frames = sys.argv[1]
manifest = {"sequences": {}}
for name in ["hero", "orchestration", "scale"]:
    d = os.path.join(frames, name)
    count = len([f for f in os.listdir(d) if f.endswith(".jpg")])
    manifest["sequences"][name] = {"path": f"assets/frames/{name}/", "count": count}
with open(os.path.join(frames, "manifest.json"), "w") as f:
    json.dump(manifest, f, indent=2)
print(json.dumps(manifest, indent=2))
EOF
