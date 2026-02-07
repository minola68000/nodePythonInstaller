#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Node (node_modules) と Python (requirements.txt) の両方をインストール（デフォルト）
exec node "$SCRIPT_DIR/node-installer.mjs"

# Node (node_modules) のみ: 上をコメントアウトし、下のコメントを外す
# exec node "$SCRIPT_DIR/node-installer.mjs" --node

# Python (requirements.txt) のみ: 上をコメントアウトし、下のコメントを外す
# exec node "$SCRIPT_DIR/node-installer.mjs" --python

# Ollama のみ: 上をコメントアウトし、下のコメントを外す
# exec node "$SCRIPT_DIR/node-installer.mjs" --ollama
