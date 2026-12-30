"""Validate and prepare the versioned synthetic smoke dataset using stdlib only."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
source = ROOT / "datasets/custom/synthetic-v0.2.json"
out = ROOT / "datasets/processed"
out.mkdir(parents=True, exist_ok=True)
data=json.loads(source.read_text(encoding="utf-8-sig"))
errors=[]; seen=set()
for row in data.get("examples", []):
    if row.get("id") in seen: errors.append(f"duplicate id: {row.get('id')}")
    seen.add(row.get("id"))
    text=row.get("text", "")
    if len(text)<12: errors.append(f"{row.get('id')}: text shorter than 12")
    if not row.get("domain") or not row.get("expected_terms"): errors.append(f"{row.get('id')}: missing domain or expected_terms")
    for term in row.get("expected_terms", []):
        if term.casefold() not in text.casefold(): errors.append(f"{row.get('id')}: expected term absent: {term}")
if errors:
    print("Dataset validation failed:", *errors, sep="\n- "); sys.exit(1)
prepared={**data,"prepared_count":len(data["examples"]),"preparation":"UTF-8 JSON validation; no normalization of source text; duplicates checked by ID."}
target=out / "synthetic-v0.2.json"
target.write_text(json.dumps(prepared,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(f"Validated {len(data['examples'])} synthetic examples -> {target}")
