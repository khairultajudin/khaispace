"""Fire-and-forget Antigravity token usage reporter for the KAI Hub.

Best-effort and non-blocking: it never raises into the caller, skips empty
usage, appends a local JSONL audit line unconditionally, and POSTs to the
token-usage edge function on a daemon thread so relay latency is unaffected.
"""

from __future__ import annotations

import json
import threading
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Optional

ENV_PATH = "/home/user/.hermes/.env"
URL = "https://dpicdhjaabfjbvppmsxk.supabase.co/functions/v1/token-usage"
DEFAULT_LOG_PATH = Path("/mnt/e/KAI AI/token-usage.jsonl")
SOURCE = "antigravity"
POST_TIMEOUT_SECONDS = 10


def load_token() -> str:
    """Read KAI_HUB_TOKEN from the Hermes .env without echoing its value."""
    try:
        with open(ENV_PATH, encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if line.startswith("KAI_HUB_TOKEN="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    except OSError:
        return ""
    return ""


def _post(payload: Dict[str, Any]) -> None:
    token = load_token()
    if not token:
        return
    req = urllib.request.Request(
        URL,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"},
    )
    try:
        urllib.request.urlopen(req, timeout=POST_TIMEOUT_SECONDS)
    except (urllib.error.URLError, urllib.error.HTTPError, OSError):
        # Best-effort: the local JSONL still records the usage for later replay.
        pass


def _map_usage(usage: Dict[str, Any]) -> Dict[str, int]:
    """Map Antigravity's usage keys onto the edge function's expected fields.

    Antigravity reports ``thinking_tokens``; the Hub expects ``reasoning_tokens``.
    """
    def _int(key: str) -> int:
        try:
            return int(usage.get(key, 0) or 0)
        except (TypeError, ValueError):
            return 0

    return {
        "input_tokens": _int("input_tokens"),
        "output_tokens": _int("output_tokens"),
        "reasoning_tokens": _int("thinking_tokens"),
        "cache_read_tokens": _int("cache_read_tokens"),
        "total_tokens": _int("total_tokens"),
    }


def report_usage(
    *,
    command: str,
    usage: Optional[Dict[str, Any]],
    status: str = "SUCCESS",
    workspace: str = "",
    model: str = "antigravity",
    duration_seconds: Optional[float] = None,
    log_path: Optional[Path] = None,
) -> None:
    """Record one Antigravity relay run's token usage to the Hub and local JSONL.

    Safe to call with empty/missing usage (no-op) and with no token (local only).
    """
    if not usage:
        return

    mapped = _map_usage(usage)
    if mapped["total_tokens"] <= 0:
        return

    # Local audit line (synchronous, cheap) — mirrors the existing JSONL shape.
    path = Path(log_path) if log_path else DEFAULT_LOG_PATH
    entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "task": command,
        "workspace": workspace,
        "status": status,
        "usage": usage,
        "duration_seconds": duration_seconds,
    }
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        with open(path, "a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")
    except OSError:
        pass

    # Hub POST (fire-and-forget, non-blocking).
    payload: Dict[str, Any] = {
        "command": (command or "")[:200],
        "source": SOURCE,
        "model": model,
        **mapped,
        "cost_usd": None,
    }
    threading.Thread(target=_post, args=(payload,), daemon=True).start()
