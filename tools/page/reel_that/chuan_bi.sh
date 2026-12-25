#!/bin/bash
# Tạo thư mục làm việc cho một reel: bash tools/page/reel_that/chuan_bi.sh /home/claude/reel
set -e
S="$(cd "$(dirname "$0")" && pwd)"; G="$(cd "$S/../../.." && pwd)"; O="${1:?cần thư mục làm việc}"
mkdir -p "$O/assets" "$O/out" "$O/clipA" "$O/clipC"
cp "$S"/{comp.js,page.html,audio.html,audio.mjs,render.mjs,on_dinh.py} "$O/"; cp "$S"/tranh/* "$O/assets/"
cp "$G"/public/art/ui/{load_track,load_fill,logo}.png "$G/public/art/hud/mb_cream.png" "$G/public/art/brew/prop_milkcan.png" "$G"/public/fonts/*.woff2 "$O/assets/"
cp "$G/public/icons/icon-1024.png" "$O/assets/icon.png"
for c in coba mai chutu shipper girl; do cp "$G/public/art/walk/$c.png" "$O/assets/"; done
[ -f "$O/fix.js" ] || node -e 'console.log("window.FIX="+JSON.stringify(Array(5000).fill([0,0])))' > "$O/fix.js"
(cd "$O" && node "$G/node_modules/rolldown/bin/cli.mjs" "$S/src/k.ts" --format iife --file k.js >/dev/null)
echo "Xong: $O"
