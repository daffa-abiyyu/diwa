#!/usr/bin/env python3
"""Append new translation keys to src/lib/i18n/translations.ts (idempotent).
Usage: python3 scripts/add-i18n-keys.py keys.json   # {"key": ["English", "Indonesia"], ...}
"""
import json, re, sys
path = "src/lib/i18n/translations.ts"
src = open(path, encoding="utf-8").read()
new = json.load(open(sys.argv[1], encoding="utf-8"))
existing = set(re.findall(r'^\s*"([^"]+)":', src, flags=re.M))
def esc(v): return json.dumps(v, ensure_ascii=False)
en_lines, id_lines = [], []
for k, (en, idv) in new.items():
    if k in existing:
        continue
    en_lines.append(f"  {esc(k)}: {esc(en)},")
    id_lines.append(f"  {esc(k)}: {esc(idv)},")
if not en_lines:
    print("nothing to add"); sys.exit(0)
marker_en = "} as const;\n\nexport type TranslationKey"
assert marker_en in src
src = src.replace(marker_en, "\n  // --- added by i18n pass ---\n" + "\n".join(en_lines) + "\n" + marker_en, 1)
marker_id = "};\n\nexport const translations"
assert marker_id in src
src = src.replace(marker_id, "\n  // --- added by i18n pass ---\n" + "\n".join(id_lines) + "\n" + marker_id, 1)
open(path, "w", encoding="utf-8").write(src)
print(f"added {len(en_lines)} keys")
