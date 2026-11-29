#!/bin/sh
# Node'u bulup bu klasördeki betiği çalıştırır. Editör ve Git arayüzlerinde PATH eksik olabilir.
klasor=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

if ! command -v node >/dev/null 2>&1; then
  for aday in /opt/homebrew/bin /usr/local/bin "$HOME/.volta/bin" "$HOME"/.nvm/versions/node/*/bin; do
    if [ -x "$aday/node" ]; then
      PATH="$aday:$PATH"
    fi
  done
  export PATH
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Hook: Node.js bulunamadı. Node 22.12 veya üstünü kurup tekrar dene." >&2
  exit 1
fi

betik=$1
shift
exec node "$klasor/$betik" "$@"
