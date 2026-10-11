#!/bin/bash
# Mỗi ngày: tạo gói nội dung rồi đăng lên Fanpage. Dùng: bash tools/page/run.sh [--that]
set -e
cd "$(dirname "$0")"
pip install -q --break-system-packages pillow numpy cairosvg requests 2>/dev/null || true
export GPV_OUT=/tmp/gpv-out
python3 daily.py --ghi
python3 post.py "$@"
