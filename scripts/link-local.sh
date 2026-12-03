#!/usr/bin/env bash
# Symlinks this cloned ux-dispatch repo into Antigravity's global plugins directory (macOS / Linux).
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PLUGINS_DIR="${HOME}/.gemini/config/plugins"
LINK_PATH="${PLUGINS_DIR}/ux-dispatch"

mkdir -p "${PLUGINS_DIR}"

if [ -L "${LINK_PATH}" ] && [ "$(readlink "${LINK_PATH}")" = "${REPO_ROOT}" ]; then
  echo "ux-dispatch is already linked: ${LINK_PATH} -> ${REPO_ROOT}"
  exit 0
fi

if [ -e "${LINK_PATH}" ]; then
  echo "Error: ${LINK_PATH} already exists. Remove or back it up before linking." >&2
  exit 1
fi

ln -s "${REPO_ROOT}" "${LINK_PATH}"
echo "Linked Antigravity plugin: ${LINK_PATH} -> ${REPO_ROOT}"
