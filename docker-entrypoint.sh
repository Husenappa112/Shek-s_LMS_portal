#!/bin/sh
# ==============================================================================
# SHEK'sLMS — Backend Container Entrypoint
# ==============================================================================
# Ensures data persistence volume is safely initialized with seed database store
# when an empty volume is mounted over /app/data, while strictly preserving
# any existing persistent records across container restarts, and seamlessly
# dropping privileges to non-root user 'node' (UID 1000).
# ==============================================================================

set -e

mkdir -p /app/data

# When running as root, ensure node user (UID 1000) owns /app/data
if [ "$(id -u)" = "0" ]; then
  chown -R node:node /app/data
  chmod 775 /app/data
fi

# Verify write permission on /app/data
if [ ! -w /app/data ]; then
  # Try fixing permissions if running as root
  if [ "$(id -u)" = "0" ]; then
    chmod 777 /app/data
  else
    echo "[SHEK'sLMS Docker] ERROR: /app/data is not writable by current user $(id -un) (UID $(id -u))."
    echo "[SHEK'sLMS Docker] Verify volume mount ownership. Expected node:node (UID 1000:1000)."
    exit 1
  fi
fi

# If mounted volume does not have mongodb_store.json (or is empty / 0-byte), populate from seed
if [ ! -s /app/data/mongodb_store.json ] && [ -s /app/data-seed/mongodb_store.json ]; then
  echo "[SHEK'sLMS Docker] Initializing /app/data/mongodb_store.json from baked-in seed..."
  cp /app/data-seed/mongodb_store.json /app/data/mongodb_store.json
  if [ "$(id -u)" = "0" ]; then
    chown node:node /app/data/mongodb_store.json
    chmod 664 /app/data/mongodb_store.json
  fi
elif [ -s /app/data/mongodb_store.json ]; then
  echo "[SHEK'sLMS Docker] Existing /app/data/mongodb_store.json detected. Preserving persistent database."
  if [ "$(id -u)" = "0" ]; then
    chown node:node /app/data/mongodb_store.json
    chmod 664 /app/data/mongodb_store.json
  fi
fi

# If running as root, drop privileges to node user (UID 1000)
if [ "$(id -u)" = "0" ]; then
  if command -v gosu >/dev/null 2>&1; then
    exec gosu node "$@"
  elif command -v runuser >/dev/null 2>&1; then
    exec runuser -u node -- "$@"
  else
    exec su -s /bin/sh node -c 'exec "$@"' -- "$@"
  fi
fi

exec "$@"
