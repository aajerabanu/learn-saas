#!/bin/sh
set -eu
dir="${CLOUDPATH_TUTOR_DIR:-$HOME/.local/share/cloudpath-tutor}"
exec "$dir/llama-b13465/llama-server" -m "$dir/tutor.gguf" --alias cloudpath --host 127.0.0.1 --port 8137 --api-key-file "$dir/key" -c 4096 -np 1 --no-webui
