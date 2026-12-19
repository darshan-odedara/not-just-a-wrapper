import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
spec = (root / "not-just-a-wrapper-v2.md").read_text(encoding="utf-8-sig")
modules = []
authored = {}
for path in (root / "src" / "content" / "curriculum").rglob("*.mdx"):
    source = path.read_text(encoding="utf-8-sig")
    identity = re.search(r'^lessonId: "([^"]+)"', source, re.M)
    status = re.search(r'^status: "([^"]+)"', source, re.M)
    if identity and status:
        authored[identity.group(1)] = status.group(1)
for match in re.finditer(r"^## (M\d+) — (.+?)\n(.*?)(?=^## |\Z)", spec, re.M | re.S):
    module, title, body = match.groups()
    lessons = []
    for item in re.finditer(r"^### ([DM][\d. X]+?) — (.+?)\n(.*?)(?=^### |\Z)", body, re.M | re.S):
        id, name, details = item.groups()
        fields = dict(re.findall(r"\*\*(Study material|Interactive visual|Lab / mastery evidence):\*\* (.+)", details))
        lessons.append(dict(id=id, title=name, slug=re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-"), status=authored.get(id, "planned"), seed=fields["Study material"], visual=fields["Interactive visual"], lab=fields["Lab / mastery evidence"]))
    modules.append(dict(id=module, title=title, lessons=lessons))
assert len(modules) == 15 and sum(len(m["lessons"]) for m in modules) == 88
path = root / "src" / "data" / "curriculum.json"
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text(json.dumps(modules, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

