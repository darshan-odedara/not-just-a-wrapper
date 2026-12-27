"""Compare the learning contract to the snapshot and generate the module review sheets.

Run after the static build. Use --write only when deliberately refreshing the review
sheets. --compare-git adds a line-by-line audit of the original advanced material
and requires the baseline commit in a local clone. No grades or dates are inferred.
"""
import argparse
from collections import Counter
import csv
from io import BytesIO, StringIO
import json
from pathlib import Path
import re
import subprocess
import tarfile

options = argparse.ArgumentParser()
options.add_argument("--write", action="store_true")
options.add_argument("--compare-git", action="store_true")
args = options.parse_args()
root = Path(__file__).resolve().parents[1]
docs = root / "docs/curriculum-overhaul"
lesson_labs = json.loads((root / "src/data/lesson-labs.json").read_text(encoding="utf-8"))
assert len(lesson_labs) == len(set(lesson_labs.values())) == 45
reviews = docs / "reviews"
base = json.loads((docs / "baseline.json").read_text(encoding="utf-8"))
inventory = base["lessons"]
manifest = json.loads((root / base["manifest"]).read_text(encoding="utf-8"))
assert len(inventory) == 88 and len(manifest) == 15
dist = root / "dist"
core = {i["id"]: i for i in json.loads((dist / "search.json").read_text(encoding="utf-8"))}
primer = {i["id"]: i for i in json.loads((dist / "primer.json").read_text(encoding="utf-8"))}
assert set(core) == inventory.keys()
assert set(primer) == {f"P{i:02}" for i in range(1, 23)}
archive = {}
if args.compare_git:
    raw = subprocess.check_output(
        ["git", "archive", base["baselineCommit"], "src/content/curriculum"], cwd=root)
    with tarfile.open(fileobj=BytesIO(raw)) as tar:
        for item in tar:
            if item.isfile():
                archive[item.name] = tar.extractfile(item).read().decode("utf-8-sig").replace("\r\n", "\n")


def parse(text):
    fields, body = text.split("---\n", 2)[1:]
    return {k: json.loads(v) for k, v in re.findall(r"^([a-zA-Z]+): (.*)$", fields, re.M)}, body


def check_file(name, content):
    path = reviews / name
    if args.write:
        reviews.mkdir(exist_ok=True)
        path.write_text(content, encoding="utf-8", newline="\n")
    else:
        assert path.read_text(encoding="utf-8") == content, f"Review sheet needs updating: {name}"


def sheet(rows):
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerows(rows)
    return out.getvalue()


# Allow only a named correction or expansion. Preserve every other original line,
# even when explanations moved to a different place in the lesson.
edits = {
    "M12.06": [("An offline candidate improves", "The candidate scores 88% offline"),
               ('    { id: "offline", label:', 'sub: "88% on prior mix"'),
               ('    { title: "The candidate passes offline evals"', 'On last week’s mix the candidate scores 88%.'),
               ('    { title: "A guardrail is violated"', 'Live success is 77.5% on the new mix.'),
               ("Last week, easy tasks", "Return to the two weeks from the opening.")],
    "M12.07": [("In 100 paired tasks, candidate improves 18", "In the primary experiment 70 tasks"),
               ("baseline = [True, False, True, False]", "baseline = ties + [False] * 14 + [True] * 6"),
               ("candidate = [True, True, False, True]", "candidate = ties + [True] * 14 + [False] * 6"),
               ("assert (improved, regressed, delta) == (2, 1, .25)", "assert (improved, regressed, delta) == (14, 6, .08)")],
}
# Only the explanations changed. Questions, answer choices and keys must still match.
quiz_corrections = {
    "M12.06": [
        "An offline candidate improves fixture success from 82% to 87%, but a canary",
        "The candidate scores 88% on the historical mix and 77.5% on the new mix. A concurrent canary comparison"
    ],
    "M12.07": [
        "In 100 paired tasks, candidate improves 18 and regresses 10, yielding net +8 percentage points. The 28 discordant pairs matter for uncertainty.",
        "In 100 paired tasks, the candidate improves 14 and regresses 6, yielding net +8 percentage points. The 20 discordant pairs matter for uncertainty."
    ]
}
with (reviews / "sources.csv").open(encoding="utf-8", newline="") as source_file:
    source_locations = {entry["reference"] for entry in csv.DictReader(source_file)}
seen = set()
used = set()
cited = set()
concepts = [["term", "introduction", "definition", "first literal mention", "earlier support"]]
prompts = [["lesson", "source", "first-use review prompts", "reader trial", "technical sign-off"]]
counts = Counter()
for module in manifest:
    rows = [["key", "display", "source", "original evidence", "disposition", "destination", "check"]]
    for index, lesson in enumerate(module["lessons"], 1):
        key = lesson["id"]
        old = inventory[key]
        label = f"{module['id']}.{index:02}"
        src = old["source"]
        f, body = parse((root / src).read_text(encoding="utf-8-sig"))
        assert key not in seen and f["lessonId"] == key
        assert old["displayId"] == label == core[key]["displayId"]
        assert old["title"] == f["title"] == lesson["title"]
        assert f["slug"] == lesson["slug"]
        replacement = lesson_labs.get(key)
        assert ("case" in old["visualizationIds"]) == bool(replacement)
        assert f["contentVersion"] == old["contentVersion"] + (2 if replacement else 1)
        assert old["prerequisites"] == f["prerequisites"] and set(f["prerequisites"]) <= seen
        seen.add(key)
        assert old["objectives"] == f["objectives"]
        assert old["questions"] == [q["question"] for q in f["quiz"]]
        assert old["glossaryTerms"] == [g["term"] for g in f["glossary"]]
        assert old["currentTask"] == f["lab"]["task"]
        assert old["acceptance"] == f["lab"]["acceptance"]
        assert [replacement if v == "case" else v for v in old["visualizationIds"]] == f["visualizationIds"]
        assert old["referenceCount"] <= len(f["references"])
        assert old["headings"] == re.findall(r"^## (.+)$", body, re.M), key
        assert body.index("## ") < body.index("<Walkthrough") and body.count("<CodeGuide />") == 1
        assert f["primerRefs"] and set(f["primerRefs"]) <= primer.keys()
        used.update(f["primerRefs"])
        if args.compare_git:
            original, original_body = parse(archive[src])
            if replacement:
                original_body = original_body.replace(f'<Lab id="case" lesson="{key}" />', f'<Lab id="{replacement}" />')
            if label in quiz_corrections:
                before, after = quiz_corrections[label]
                for question in original["quiz"]:
                    question["explanation"] = question["explanation"].replace(before, after)
            for field in ("quiz", "lab", "glossary", "objectives", "references"):
                assert original[field] == f[field], (key, field)
            lost = Counter(original_body.splitlines()) - Counter(body.splitlines())
            lost.pop("", None)
            for before, after in edits.get(label, []):
                matches = [line for line in lost if line.startswith(before)]
                assert len(matches) == 1 and after in body
                del lost[matches[0]]
            assert not lost, (key, list(lost)[:2])
        url = core[key]["url"]
        html = (dist / url.strip("/") / "index.html").read_text(encoding="utf-8")
        anchors = set(re.findall(r' id="([^"]+)"', html))
        def row(code, evidence, anchor, proof, status="retained"):
            assert anchor in anchors, (key, anchor)
            rows.append([key+"/"+code, label, src, evidence, status, url+"#"+anchor, proof])
            counts[code.split("-")[0]] += 1

        row("entry", f["start"]["hook"], "starting-point", "Fresh input and optional feedback", "expanded")
        row("study", old["masterStudy"], "study", "Check advanced brief against worked mechanism", "open")
        row("visual", old["masterVisual"], "study", "Check controls against the visual brief", "open")
        row("implementation", old["masterLab"], "engineering-lab", "Compare exact master conditions with lab", "open")
        row("python", "Executable Python example", "code-guide", "Run fenced and downloaded examples")
        row("transfer", f["start"]["transfer"], "transfer", "Independent engineering task", "expanded")
        for n, item in enumerate(f["objectives"],1):
            row(f"objective-{n}", item, "goals", "Compare with exercise and rubric")
        for n, item in enumerate(f["glossary"],1):
            row(f"term-{n}", item["term"], "glossary", "Check definition at first use")
            pages = [("opening",str(f["start"]["scene"])), ("worked steps",str(f["start"]["steps"])),
                     ("advanced material",body), ("assessment",str(f["quiz"]))]
            first = next((name for name,text in pages if item["term"].casefold() in text.casefold()), "glossary only")
            concepts.append([item["term"], label, item["definition"], first, " ".join(f["primerRefs"]+f["prerequisites"])])
        for n,item in enumerate(f["quiz"],1):
            row(f"quiz-{n}", item["question"], "practice", "Answer options and key unchanged, example aligned" if label in quiz_corrections else "Answer options and explanation unchanged")
        for n,item in enumerate(f["lab"]["acceptance"],1):
            row(f"criterion-{n}", item, "engineering-lab", "Original acceptance test and solution")
        for n,item in enumerate(f["visualizationIds"],1):
            anchor = "lab-"+item
            if item == replacement:
                assert anchor in anchors and 'id="lab-case"' in html and f'data-lab="{item}"' in html, key
            row(f"control-{n}", item, anchor if anchor in anchors else "simulation", "Exercise at phone width")
        for n,item in enumerate(f["references"],1):
            cited.add(item["url"])
            row(f"reference-{n}", item["url"], "references", item["version"]+" | verify claims independently", "open")
        text = " ".join([f["start"]["scene"], *f["start"]["steps"], body, str(f["quiz"]), f["lab"]["task"]])
        terms = list(dict.fromkeys(re.findall(r"\b[A-Z][A-Z0-9]{1,8}\b",text)))
        prompts.append([label,src," ".join(terms),"untested","pending"])
    check_file(module["id"]+".csv", sheet(rows))

assert seen == inventory.keys() and used == primer.keys()
assert cited == source_locations, ("Source access sheet requires review", cited ^ source_locations)
check_file("concepts.csv",sheet(concepts))
check_file("review-queue.csv",sheet(prompts))
print(f"Mapped {len(seen)} lessons and {len(used)} primer units. {dict(counts)}")
if args.compare_git:
    print("Original lesson lines and assessment payloads preserved apart from the named editorial changes.")
