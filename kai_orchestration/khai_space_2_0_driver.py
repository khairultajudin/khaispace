"""Khai Space 2.0 — phased AER driver.

Runs Phase 0-2 then Phase 3-4 via monitor_relay, resuming the same Antigravity
conversation. Stops BEFORE deploy (Phase 5) so KAI can verify scope first.

Usage:
    python3 khai_space_2_0_driver.py
"""
from __future__ import annotations

import json
import sys
import time
from pathlib import Path

sys.path.insert(0, "/mnt/e/KhaiSpace")

from kai_orchestration.aer_monitor import monitor_relay

WORKSPACE = "/mnt/e/KhaiSpace"
BRIEF = r"E:\KhaiSpace\KHAI_SPACE_2_0_BRIEF.md"
LOG = Path("/mnt/e/KhaiSpace/kai_orchestration/khai_space_2_0_run.log")
STATE = Path("/mnt/e/KhaiSpace/kai_orchestration/khai_space_2_0_state.json")

PHASE_A = (
    "Read the AER engineering brief in full from this file: "
    f"{BRIEF} . "
    "Then execute Phase 0 (audit), Phase 1 (design system + core redesign) and "
    "Phase 2 (pages + project experience) COMPLETELY and autonomously, following "
    "the brief exactly. Keep the private Hub (apps/hub) untouched and never touch "
    "BizTrack/Supabase/Vercel. Do NOT deploy and do NOT run Phase 5 yet. "
    "Report: (1) audit findings, (2) files changed, (3) what you built."
)

PHASE_B = (
    "Continue the Khai Space 2.0 build. Re-read the brief at "
    f"{BRIEF} and execute Phase 3 (interactive features: project explorer, "
    "project brief builder, estimator, WhatsApp handoff, interactive lab) and "
    "Phase 4 (AI project assistant architecture) COMPLETELY. Do NOT deploy. "
    "Report files changed and what you tested."
)


def log(msg: str) -> None:
    line = f"[{time.strftime('%H:%M:%S')}] {msg}"
    with LOG.open("a", encoding="utf-8") as f:
        f.write(line + "\n")
    print(line, flush=True)


def save_state(state: dict) -> None:
    STATE.write_text(json.dumps(state, indent=2, ensure_ascii=False), encoding="utf-8")


def heartbeat_maker(label: str):
    def hb(elapsed: int) -> None:
        log(f"{label} running… elapsed {elapsed}s")
    return hb


def run_phase(task: str, label: str, conv: str | None) -> dict:
    log(f"=== START {label} ===")
    result = monitor_relay(
        task=task,
        workspace_dir=WORKSPACE,
        conversation_id=conv,
        timeout_seconds=1800,
        heartbeat_seconds=30,
        heartbeat=heartbeat_maker(label),
    )
    log(f"=== END {label}: status={result.get('status')} conv={result.get('conversation_id')} ===")
    log(f"{label} response: {str(result.get('response'))[:1500]}")
    if result.get("error"):
        log(f"{label} error: {result['error'][:1500]}")
    return result


def main() -> int:
    LOG.write_text("", encoding="utf-8")
    log("Driver started")

    a = run_phase(PHASE_A, "PHASE_0_2", None)
    conv = a.get("conversation_id")
    save_state({"phase_a": a, "conversation_id": conv, "ts": time.time()})

    if a.get("status") not in ("SUCCESS", "success") and not a.get("response"):
        log("Phase A did not succeed; aborting before Phase B.")
        return 1

    b = run_phase(PHASE_B, "PHASE_3_4", conv)
    save_state({"phase_a": a, "phase_b": b, "conversation_id": b.get("conversation_id") or conv, "ts": time.time()})

    log("Phase 0-4 complete. Stopping before deploy for KAI scope verification.")
    log("DRIVER DONE")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
