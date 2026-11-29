#!/bin/sh
# Hook'ları kurar. Depoyu yeni klonladıysan bir kez çalıştır:  npm run hooks:kur
set -e
hooks=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd -P)
depo=$(CDPATH= cd -- "$hooks/../../.." && pwd -P)

if [ ! -e "$depo/.git" ]; then
  git -C "$depo" init -q -b main
  echo "Git deposu oluşturuldu: $depo"
fi

chmod +x "$hooks/git/pre-push" "$hooks/calistir.sh" "$hooks/kur.sh"

hedef="finance-tracker/dist/Hooks/git"
mevcut=$(git -C "$depo" config --local core.hooksPath || true)
if [ -n "$mevcut" ] && [ "$mevcut" != "$hedef" ]; then
  echo "core.hooksPath zaten '$mevcut'. Değiştirmek için: git config --unset core.hooksPath" >&2
  exit 1
fi
git -C "$depo" config core.hooksPath "$hedef"
echo "pre-push hook etkin (core.hooksPath = $hedef)"
