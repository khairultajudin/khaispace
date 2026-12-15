"""October 2026 Cytron Insights — full-month summary via Antigravity relay."""
from __future__ import annotations

import json
import sys
import time
from pathlib import Path

sys.path.insert(0, "/mnt/e/KhaiSpace")

from kai_orchestration.aer_monitor import monitor_relay

WORKSPACE = "/mnt/e/KAI AI/Cytron Insights"
LOG = Path("/mnt/e/KhaiSpace/kai_orchestration/october_insight_run.log")
STATE = Path("/mnt/e/KhaiSpace/kai_orchestration/october_insight_state.json")

TASK = """Produce the FULL October 2026 monthly customer-insights summary for Cytron, completing and expanding the existing partial draft.

WORKFLOW:
1. Read the reference format from: Monthly Insights/cytron-monthly-summary-2026-09.md — follow this EXACT structure (all sections, tables, headings, style).
2. Read the existing partial draft at Monthly Insights/cytron-monthly-summary-2026-10.md (covers only 1-12 Oct). Preserve its correct findings and EXTEND them to the full month (1-31 Oct).
3. Read EVERY file in PDFs/10-Oct/ (54 files total):
   - 22 daily-insights PDFs (daily-insights-2026-10-01.pdf through daily-insights-2026-10-30.pdf)
   - 5 support-ai-analytics PDFs (support-ai-analytics-2026-09-26-2026-10-01.pdf, ...2026-10-03-2026-10-08.pdf, ...2026-10-10-2026-10-15.pdf, ...2026-10-17-2026-10-22.pdf, ...2026-10-24-2026-10-29.pdf)
   - 4 weekly-insights PDFs (weekly-insights-2026-09-26-2026-10-02.pdf, ...2026-10-10-2026-10-16.pdf, ...2026-10-17-2026-10-23.pdf, ...2026-10-24-2026-10-30.pdf)
   - 23 dashboard screenshot JPGs (photo_*.jpg and photo_2026-10-1*.jpg)
   Extract the text from all 31 PDFs (use Python PyPDF2/pdfplumber/pypdf or any available tool) and visually read the 23 dashboard images (they contain sentiment percentages and issue tallies).
4. Optionally cross-check against cytron-customer-insights.md (large aggregate source in the project root).

OUTPUT:
Write the FINAL full-month summary to Monthly Insights/cytron-monthly-summary-2026-10.md (overwrite the partial draft), covering 1-31 Oct 2026, with the SAME section set as the September template:
- Header + coverage line (full month, with accurate counts of reports and dashboards)
- Sentiment trend (weekly) + a daily sentiment table covering ALL October days
- Top recurring issues (ranked, whole month)
- Top keywords searched (webstore)
- Top products mentioned (month)
- Bug reports (month)
- Feature requests (month)
- Jan-Oct comparison table (extend September's Jan-Sep table with an October column)
- Recommended actions (Marketing + Product)
- Key takeaways
- Tutorial content opportunities (if the September template includes that section)

Use REAL numbers from the data - do not fabricate. Where exact totals are uncertain, mark as approximate (~). Finish by reporting: (1) the files you changed, (2) the final coverage totals, and (3) a 5-bullet summary of October's key findings."""


def log(msg: str) -> None:
    line = f"[{time.strftime('%H:%M:%S')}] {msg}"
    with LOG.open("a", encoding="utf-8") as f:
        f.write(line + "\n")
    print(line, flush=True)


def heartbeat(elapsed: int) -> None:
    log(f"October insight running... elapsed {elapsed}s")


def main() -> int:
    LOG.write_text("", encoding="utf-8")
    log("October insight driver started")
    log(f"Workspace: {WORKSPACE}")

    result = monitor_relay(
        task=TASK,
        workspace_dir=WORKSPACE,
        conversation_id=None,
        timeout_seconds=1800,
        heartbeat_seconds=30,
        heartbeat=heartbeat,
    )

    log(f"status={result.get('status')} conv={result.get('conversation_id')}")
    log(f"response: {str(result.get('response'))[:3000]}")
    if result.get("error"):
        log(f"error: {result['error'][:2000]}")

    STATE.write_text(
        json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    log("DRIVER DONE")
    return 0 if result.get("status") in ("SUCCESS", "success") else 1


if __name__ == "__main__":
    raise SystemExit(main())
