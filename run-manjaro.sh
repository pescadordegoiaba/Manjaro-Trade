#!/usr/bin/env sh
set -eu

PORT="${PORT:-4173}"
HOST="${HOST:-127.0.0.1}"

printf "Manjaro Crypto Trade em http://%s:%s\n" "$HOST" "$PORT"
python3 -m http.server "$PORT" --bind "$HOST"
