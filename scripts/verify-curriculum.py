from pathlib import Path
import re
import json
import subprocess
import sys
from pathlib import PurePosixPath

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / "src/data/curriculum.json").read_text(encoding="utf-8"))
expected = {lesson["id"]: (module["id"], lesson["slug"]) for module in manifest for lesson in module["lessons"]}
entries = list((root / "src/content/curriculum").rglob("*.mdx"))
assert len(expected) == len(entries) == 88
seen = set()
count = 0
for path in entries:
    content = path.read_text(encoding="utf-8-sig")
    identity = re.search(r'^lessonId: "([^"]+)"', content, re.M).group(1)
    assert identity in expected and identity not in seen
    seen.add(identity)
    for index, code in enumerate(re.findall(r"^\x60{3}python\s*\n(.*?)^\x60{3}", content, re.M | re.S)):
        result = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, timeout=10)
        if result.returncode:
            raise AssertionError(f"{identity} example {index + 1}: {result.stderr}")
        count += 1
assert seen == set(expected)
print(f"Validated {len(seen)} lesson IDs and executed {count} Python fixtures.")
primer = list((root / "src/content/primer").glob("*.mdx"))
assert len(primer) == 22
primer_count = 0
for path in primer:
    content = path.read_text(encoding="utf-8")
    for code in re.findall(r"^\x60{3}python\s*\n(.*?)^\x60{3}", content, re.M | re.S):
        result = subprocess.run([sys.executable, "-I", "-c", code], capture_output=True, timeout=10)
        assert not result.returncode, (path, result.stderr)
        primer_count += 1
    for sql in re.findall(r"^\x60{3}sql\s*\n(.*?)^\x60{3}", content, re.M | re.S):
        import sqlite3
        db = sqlite3.connect(":memory:")
        db.executescript(sql)
        assert db.execute("SELECT title, body FROM chats JOIN messages ON chats.id = messages.chat").fetchall() == [("Orders", "Where is parcel 42?")]
        db.close()
        primer_count += 1
print(f"Validated {len(primer)} primer units and ran {primer_count} Python and SQLite examples.")
if (root / "dist").is_dir():
    for identity, (module, slug) in expected.items():
        path = root / "dist" / "learn" / module.lower() / slug / "index.html"
        assert path.is_file(), f"Missing route for {identity}"
    print("All 88 generated core lesson routes exist.")
    for n in range(1, 7):
        snapshot = root / "dist" / "labs" / f"milestone-{n}.py"
        result = subprocess.run([sys.executable, "-I", str(snapshot)], capture_output=True, timeout=10)
        assert result.returncode == 0 and f"help-42-a {n}.".encode() in result.stdout, (snapshot, result.stderr)
    print("Executed all six cumulative capstone downloads.")
    labs_executed = 0
    for identity, (_, slug) in expected.items():
        lab_path = root / "dist" / "labs" / f"{slug}.py"
        assert lab_path.is_file(), f"Missing downloadable Python lab for {identity}: {lab_path}"
        result = subprocess.run([sys.executable, str(lab_path)], capture_output=True, text=True, timeout=10)
        if result.returncode:
            raise AssertionError(f"Generated lab {identity} ({slug}.py) failed: {result.stderr}")
        labs_executed += 1
    print(f"Executed all {labs_executed} generated downloadable Python labs.")

from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

class LinkCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                self.ids.add(value)
        if tag == "a":
            for key, value in attrs:
                if key == "href" and value:
                    self.links.append(value)

if (root / "dist").is_dir():
    dist = root / "dist"
    checked = 0
    pages = {}
    for page in dist.rglob("*.html"):
        parser = LinkCollector()
        parser.feed(page.read_text(encoding="utf-8"))
        pages[page] = parser
    for page, parser in pages.items():
        for href in parser.links:
            parsed = urlsplit(href)
            if parsed.scheme or parsed.netloc:
                continue
            path = unquote(parsed.path)
            target = page if not path else (dist if path.startswith("/") else page.parent) / PurePosixPath(path.lstrip("/"))
            if target.is_dir():
                target = target / "index.html"
            assert target.is_file(), f"Broken internal link {href} in {page}"
            if parsed.fragment:
                assert target in pages and unquote(parsed.fragment) in pages[target].ids, f"Broken anchor {href} in {page}"
            checked += 1
    print(f"Checked {checked} generated internal page links.")
