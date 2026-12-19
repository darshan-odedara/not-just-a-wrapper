"""Deterministic capstone: durable agent loop with a fake remote ticket service.

Run: python public/labs/agent-runtime.py
This teaching fixture uses temporary SQLite databases and never contacts a
network or operates on a real user's data. Both stores survive worker restarts.
"""
from dataclasses import dataclass
from pathlib import Path
import hashlib
import json
import sqlite3
import tempfile
from typing import Literal


@dataclass(frozen=True)
class ToolCall:
    name: str
    title: str


@dataclass(frozen=True)
class Reply:
    kind: Literal["tool", "final"]
    call: ToolCall | None = None
    text: str = ""


class FakeProvider:
    def generate(self, tool_result: str | None) -> Reply:
        if tool_result is None:
            return Reply("tool", call=ToolCall("create_ticket", "Synthetic request"))
        return Reply("final", text=f"Created ticket {tool_result}")


class RemoteTickets:
    """Separate database models an independently committed external service."""

    def __init__(self, path: Path):
        self.db = sqlite3.connect(path)
        self.db.execute(
            "CREATE TABLE IF NOT EXISTS ticket "
            "(operation_key TEXT PRIMARY KEY, title TEXT NOT NULL, ticket_id TEXT NOT NULL)"
        )

    def create(self, key: str, title: str) -> str:
        ticket_id = "T-" + hashlib.sha256(key.encode()).hexdigest()[:8]
        with self.db:
            self.db.execute("INSERT OR IGNORE INTO ticket VALUES (?, ?, ?)",
                            (key, title, ticket_id))
        saved_title, saved_id = self.db.execute(
            "SELECT title, ticket_id FROM ticket WHERE operation_key = ?", (key,)
        ).fetchone()
        if saved_title != title:
            raise ValueError("Operation key reused with different arguments")
        return saved_id

    def count(self) -> int:
        return self.db.execute("SELECT count(*) FROM ticket").fetchone()[0]

    def close(self):
        self.db.close()


class Runtime:
    def __init__(self, path: Path, remote: RemoteTickets):
        self.db = sqlite3.connect(path)
        self.remote = remote
        self.provider = FakeProvider()
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS run (
                id TEXT PRIMARY KEY, status TEXT NOT NULL,
                tool_result TEXT, final TEXT, steps INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS approval (
                run_id TEXT PRIMARY KEY, action_hash TEXT NOT NULL,
                actor TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS intent (
                run_id TEXT PRIMARY KEY, operation_key TEXT NOT NULL UNIQUE,
                action_hash TEXT NOT NULL, title TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS event (
                run_id TEXT NOT NULL, seq INTEGER NOT NULL,
                kind TEXT NOT NULL, payload TEXT NOT NULL,
                PRIMARY KEY (run_id, seq)
            );
        """)

    @staticmethod
    def action_digest(call: ToolCall) -> str:
        canonical = json.dumps({"name": call.name, "title": call.title}, sort_keys=True)
        return hashlib.sha256(canonical.encode()).hexdigest()

    def event(self, run_id: str, kind: str, payload: dict):
        # Called within each transaction. This fixture has one runtime worker.
        seq = self.db.execute(
            "SELECT COALESCE(MAX(seq), 0) + 1 FROM event WHERE run_id = ?", (run_id,)
        ).fetchone()[0]
        self.db.execute("INSERT INTO event VALUES (?, ?, ?, ?)",
                        (run_id, seq, kind, json.dumps(payload)))

    def create_run(self, run_id: str):
        with self.db:
            self.db.execute("INSERT INTO run(id, status) VALUES (?, 'queued')", (run_id,))
            self.event(run_id, "queued", {})

    def approve(self, run_id: str, call: ToolCall, actor: str):
        status = self.row(run_id)[0]
        if status != "waiting_approval":
            raise ValueError("Run is not waiting for approval")
        with self.db:
            self.db.execute("INSERT OR REPLACE INTO approval VALUES (?, ?, ?)",
                            (run_id, self.action_digest(call), actor))
            self.event(run_id, "approved", {"actor": actor, "action_hash": self.action_digest(call)})

    def row(self, run_id: str):
        return self.db.execute(
            "SELECT status, tool_result, final, steps FROM run WHERE id = ?", (run_id,)
        ).fetchone()

    def run(self, run_id: str, *, can_create: bool, max_steps: int = 4,
            crash_after_remote: bool = False) -> str:
        status, result, final, steps = self.row(run_id)
        if status in {"completed", "cancelled", "failed"}:
            return status
        while steps < max_steps:
            # A committed intent belongs to this one-tool run. Recover the
            # exact payload even if a new model sample would differ.
            intent = self.db.execute(
                "SELECT operation_key, action_hash, title FROM intent WHERE run_id=?",
                (run_id,),
            ).fetchone()
            if intent and result is None:
                reply = Reply("tool", call=ToolCall("create_ticket", intent[2]))
            else:
                reply = self.provider.generate(result)
            if reply.kind == "final":
                with self.db:
                    self.db.execute("UPDATE run SET status='completed', final=?, steps=steps+1 WHERE id=?",
                                    (reply.text, run_id))
                    self.event(run_id, "completed", {"result": reply.text})
                return "completed"
            call = reply.call
            if call is None or call.name != "create_ticket" or not can_create:
                with self.db:
                    self.db.execute("UPDATE run SET status='failed' WHERE id=?", (run_id,))
                    self.event(run_id, "denied", {})
                return "failed"
            digest = self.action_digest(call)
            approval = self.db.execute("SELECT action_hash FROM approval WHERE run_id=?", (run_id,)).fetchone()
            if approval is None or approval[0] != digest:
                with self.db:
                    self.db.execute("UPDATE run SET status='waiting_approval' WHERE id=?", (run_id,))
                    self.event(run_id, "approval_required", {"action_hash": digest})
                return "waiting_approval"
            key = f"{run_id}/create-ticket"
            with self.db:
                if intent is None:
                    self.db.execute("INSERT INTO intent VALUES (?, ?, ?, ?)",
                                    (run_id, key, digest, call.title))
                    self.event(run_id, "intent_recorded", {"operation_key": key})
                elif intent != (key, digest, call.title):
                    raise ValueError("Stored intent does not match action")
                else:
                    self.event(run_id, "intent_resumed", {"operation_key": key})
                self.db.execute("UPDATE run SET status='running' WHERE id=?", (run_id,))
            result = self.remote.create(key, call.title)
            if crash_after_remote:
                raise RuntimeError("Injected crash after remote commit")
            with self.db:
                self.db.execute("UPDATE run SET tool_result=?, steps=steps+1 WHERE id=?", (result, run_id))
                self.event(run_id, "tool_result", {"ticket_id": result})
            _, _, _, steps = self.row(run_id)
        with self.db:
            self.db.execute("UPDATE run SET status='failed' WHERE id=?", (run_id,))
            self.event(run_id, "budget_exhausted", {})
        return "failed"

    def replay_after(self, run_id: str, cursor: int):
        return self.db.execute("SELECT seq, kind, payload FROM event WHERE run_id=? AND seq>? ORDER BY seq",
                               (run_id, cursor)).fetchall()

    def close(self):
        self.db.close()


def demo():
    with tempfile.TemporaryDirectory() as sandbox:
        path = Path(sandbox)
        remote = RemoteTickets(path / "remote.sqlite")
        runtime = Runtime(path / "runtime.sqlite", remote)
        runtime.create_run("run-7")
        assert runtime.run("run-7", can_create=True) == "waiting_approval"
        runtime.approve("run-7", ToolCall("create_ticket", "Stale title"), "learner")
        assert runtime.run("run-7", can_create=True) == "waiting_approval"
        assert remote.count() == 0
        runtime.approve("run-7", ToolCall("create_ticket", "Synthetic request"), "learner")
        try:
            runtime.run("run-7", can_create=True, crash_after_remote=True)
        except RuntimeError as error:
            assert str(error) == "Injected crash after remote commit"
        else:
            raise AssertionError("Expected crash")
        assert remote.count() == 1
        runtime.close()
        runtime = Runtime(path / "runtime.sqlite", remote)
        class ResumeProvider(FakeProvider):
            def generate(self, tool_result: str | None) -> Reply:
                assert tool_result is not None, "Recovery sampled a new proposal"
                return super().generate(tool_result)

        runtime.provider = ResumeProvider()
        assert runtime.run("run-7", can_create=True) == "completed"
        events = runtime.replay_after("run-7", 0)
        assert [kind for _, kind, _ in events].count("intent_recorded") == 1
        assert runtime.replay_after("run-7", events[-3][0]) == events[-2:]
        assert runtime.run("run-7", can_create=True) == "completed"
        assert events == runtime.replay_after("run-7", 0)
        runtime.provider = FakeProvider()
        assert remote.count() == 1
        runtime.create_run("denied-run")
        assert runtime.run("denied-run", can_create=False) == "failed"
        assert remote.count() == 1
        for seq, kind, payload in runtime.replay_after("run-7", 0):
            print(seq, kind, payload)
        runtime.close()
        remote.close()
        print("All capstone assertions passed.")


if __name__ == "__main__":
    demo()
