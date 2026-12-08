#!/bin/sh
# trial reels v2: the full sequential build. A name with :nohook re-encodes from an existing hook render.
cd "$(dirname "$0")"
B=../../../brand/edits/trial-reels-v2/build
for spec in "$@"; do
  n=${spec%%:*}; flag=""; [ "$spec" != "$n" ] && flag="--no-hook-render"
  ~/tools/brand-venv/Scripts/python -I assemble.py "$n" $flag > "$B/$n.log" 2>&1 && ~/tools/brand-venv/Scripts/python -I qa.py "$n" >> "$B/$n.log" 2>&1
  echo "$n done rc=$?"
done
