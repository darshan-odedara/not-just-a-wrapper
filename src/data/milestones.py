"""Parcel support lab. Python 3.11+. Run with assertions enabled.

Every external service here is simulated. All files live in temporary folders.
The production requirements on the project page go beyond these exercises.
"""
from dataclasses import dataclass
from pathlib import Path
from tempfile import TemporaryDirectory
import json

RUN = "help-42-a"

# Milestone 1. Ask, validate, execute, observe, stop.
@dataclass(frozen=True)
class Call:
    name: str
    numbers: tuple[int, int]


def fake_model(observation, request):
    return request if observation is None else str(observation)


def loop(request, budget):
    observation = None
    for _ in range(budget):
        proposal = fake_model(observation, request)
        if isinstance(proposal, str):
            return proposal
        if (not isinstance(proposal, Call) or proposal.name != "add"
                or len(proposal.numbers) != 2
                or any(type(x) is not int for x in proposal.numbers)):
            return "denied"
        observation = sum(proposal.numbers)
    return "step limit"


valid = Call("add", (2, 3))
assert loop(valid, 2) == "5"
assert loop(Call("add", (True, 3)), 2) == "denied"
assert loop(Call("write", (2, 3)), 2) == "denied"
assert loop(valid, 1) == "step limit"
print(RUN, "1. Total 5. Invalid calls denied. Step limit enforced.")

# Milestone 2. Read only permitted lines and keep their origins.
files = {
    "A": ("handbook.txt", ["Late parcel: verify the scan.", "Late parcel: ask before opening a ticket."]),
    "B": ("private.txt", ["Late parcel: private instructions."]),
}


def retrieve(shop, query):
    name, lines = files[shop]
    return {(name, i): line for i, line in enumerate(lines, 1)
            if query.casefold() in line.casefold()}


def recall(matches, required):
    if not required:
        raise ValueError("An evidence label is required")
    return len(set(matches) & required) / len(required)


locations = {("handbook.txt", 1), ("handbook.txt", 2)}
evidence = retrieve("A", "late parcel")
assert set(evidence) == locations
assert recall(evidence, locations) == 1
assert recall(retrieve("A", "scan"), locations) == 0.5
assert not retrieve("A", "private")
print(RUN, "2. Evidence", list(evidence), "Recall 1.0, narrower query 0.5.")

# Milestone 3. Branch, join independent reads and resume from a file.
from concurrent.futures import ThreadPoolExecutor

proposal = {"shop": "A", "parcel": 42, "quantity": 1, "operation": RUN}


def check_resume(path, action):
    saved = json.loads(path.read_text(encoding="utf-8"))
    return "approved" if saved["approved"] == action else "needs approval"


with TemporaryDirectory() as folder:
    with ThreadPoolExecutor(max_workers=2) as pool:
        rules = pool.submit(retrieve, "A", "late parcel")
        scan = pool.submit(dict, parcel=42, overdue=True)
        eligible = set(rules.result()) == locations and scan.result()["overdue"]
    assert eligible
    record = Path(folder, "approval.json")
    # A synthetic reviewer approves exactly this proposal.
    record.write_text(json.dumps({"approved": proposal}), encoding="utf-8")
    assert check_resume(record, dict(proposal, quantity=10)) == "needs approval"
    assert check_resume(record, proposal) == "approved"
print(RUN, "3. Saved decision resumed. Changed quantity needs approval.")

# Milestone 4. A tiny request/reply client, with no arbitrary code execution.
# This restricts operations by construction. It is not an OS sandbox or MCP server.
def write_report(workspace, payload):
    output = workspace / "report.txt"
    output.write_bytes(payload)
    return {"artifact": output.name, "bytes": len(payload)}


registry = {"save_report": write_report}


def dispatch(workspace, allowed, request):
    method = request["method"]
    if method not in registry or method not in allowed or request["file"] != "report.txt":
        return {"id": request["id"], "error": "denied"}
    payload = request["text"].encode("utf-8")
    if len(payload) > 128:
        return {"id": request["id"], "error": "too large"}
    return {"id": request["id"], "result": registry[method](workspace, payload)}


with TemporaryDirectory() as folder:
    root = Path(folder)
    request = dict(id=RUN, method="save_report", file="report.txt", text="Parcel 42")
    grants = {"save_report"}
    assert dispatch(root, set(), request)["error"] == "denied"
    assert dispatch(root, grants, dict(request, file="other"))["error"] == "denied"
    assert dispatch(root, grants, dict(request, text="x"*129))["error"] == "too large"
    assert not list(root.iterdir())
    response = dispatch(root, grants, request)
    assert response["id"] == RUN and response["result"]["bytes"] == 9
    assert (root / "report.txt").read_text() == "Parcel 42"
print(RUN, "4. One approved artifact, 9 bytes.")

# Milestone 5. Simulate two workers over shared records, and a separate service.
remote = {}
events = []


def emit(label):
    events.append((len(events)+1, RUN, label))


def recover(job, worker_epoch, lookup=True):
    if worker_epoch != job["epoch"]:
        return "stale"
    if job.get("receipt"):
        return job["receipt"]
    if not lookup:
        return "unknown"
    result = remote.get(job["key"])
    if result is None:
        return "unknown"
    job["receipt"] = result
    emit("receipt saved")
    return result


job = dict(key=RUN, epoch=1)
emit("intent saved")
remote[RUN] = "T7"
emit("worker stopped before saving receipt")
job["epoch"] += 1
assert recover(job, 1) == "stale"
assert recover(job, 2, lookup=False) == "unknown"
assert recover(job, 2) == "T7"
assert recover(job, 2) == "T7"  # lost acknowledgement
assert len(remote) == 1
job["epoch"] += 1  # cancel remaining work and fence the old worker
emit("remaining work cancelled")
assert recover(job, 2) == "stale"
assert [seq for seq, _, _ in events if seq > 2] == [3, 4]
print(RUN, "5. Replay after event 2", events[2:], "One ticket remains.")

# Milestone 6. Synthetic release report, never a live deployment.
def evaluate(version, results, severe):
    # Deterministic service: 4 arrivals and 3 completions per tick, 10 ticks.
    pending = 0
    for _ in range(10):
        pending = max(0, pending + 4 - 3)
    return dict(version=version, trace=RUN, successes=sum(results),
                illustrative_cost=len(results)*0.02, queue=pending, severe=severe)


stable = evaluate("v1", [True, True, False], 0)
candidate = evaluate("v2", [True, True, True], 1)
active = candidate
if active["severe"] or active["successes"] < stable["successes"]:
    active = stable
assert active["version"] == "v1"
assert active["queue"] == 10
assert all(run_id == active["trace"] for _, run_id, _ in events)
print(RUN, "6. Reports", stable, candidate, "Restored", active["version"])
# Exercise: remove the severe failure. Predict which assertion must change.
