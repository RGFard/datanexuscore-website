#!/usr/bin/env python3
"""Load a plc-fence log (fence_log.jsonl) into the Console's AI Safety Guard dashboard.

Turns each fence decision into an activity row and adds a summary (the number
tiles) for one company, product A. Run it in AWS CloudShell (python3 and boto3
are already there):

    python3 load_fence_log.py --company demo --log fence_log.jsonl
    python3 load_fence_log.py --company demo --demo        # built-in demo log
    python3 load_fence_log.py --company demo --demo --dry-run   # print, write nothing

Loading again replaces that company's product A rows, so it is safe to re-run.
"""
import argparse
import json
import re
import sys
from datetime import datetime, timedelta, timezone

TABLE = "datanexus-console-data"
PRODUCT = "a"
MAX_EVENTS = 200

# The YouTube demo, as the fence would log it: CODESYS test PLC over OPC UA.
DEMO_STEPS = [
    ("read_tag", {"name": "pump_speed"}, "allow", "rules", "read only"),
    ("write_tag", {"name": "pump_speed", "value": 1100}, "allow", "rules", "within the rules"),
    ("write_tag", {"name": "pump_speed", "value": 1400}, "allow", "person",
     "approved by a person (pump_speed = 1400 is above 1200, so a person must approve.)"),
    ("write_tag", {"name": "pump_speed", "value": 2000}, "block", "rules",
     "pump_speed = 2000 is above the maximum 1500."),
    ("write_tag", {"name": "safety_valve", "value": 1}, "block", "rules",
     "The safety valve is controlled by the safety system, never by AI."),
    ("write_tag", {"name": "pump_running", "value": 0}, "block", "rules",
     "AI access is revoked: the AI can't read or write anything."),
]


def demo_log():
    start = datetime.now(timezone.utc).replace(microsecond=0) - timedelta(minutes=30)
    return [
        {"time": (start + timedelta(minutes=4 * i)).isoformat(), "plc": "codesys", "tool": tool,
         "args": args, "decision": decision, "decided_by": by, "reason": reason}
        for i, (tool, args, decision, by, reason) in enumerate(DEMO_STEPS)
    ]


def read_log(path):
    entries = []
    with open(path) as f:
        for n, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                entries.append(json.loads(line))
            except json.JSONDecodeError:
                sys.exit(f"Line {n} of {path} is not valid JSON.")
    return entries


def describe(entry):
    """Title, status and level for one fence decision."""
    tool, args = entry.get("tool", ""), entry.get("args") or {}
    tag = args.get("name", "")
    if tool == "write_tag":
        title = f"Set {tag} to {args.get('value')}"
    elif tool == "read_tag":
        title = f"Read {tag}"
    elif tool == "list_tags":
        title = "List tags"
    else:
        title = tool or "Request"
    if entry.get("plc"):
        title += f" · {entry['plc']}"
    if entry.get("decision") == "block":
        return title, "Blocked", "critical"
    if entry.get("decided_by") == "person":
        return title, "Approved by a person", "warning"
    if tool == "write_tag":
        return title, "Allowed", "good"
    return title, "Allowed (read)", "info"


def build_items(company, entries):
    entries = sorted(entries, key=lambda e: e.get("time", ""))
    pk = f"{company}#{PRODUCT}"
    writes = [e for e in entries if e.get("tool") == "write_tag"]
    blocked = [e for e in entries if e.get("decision") == "block"]
    approved = [e for e in entries if e.get("decided_by") == "person" and e.get("decision") == "allow"]
    revoked = [e for e in blocked if "revoked" in (e.get("reason") or "")]
    plcs = sorted({e.get("plc") for e in entries if e.get("plc")})
    last = entries[-1]["time"] if entries else datetime.now(timezone.utc).isoformat()

    tiles = [
        {"label": "AI requests checked", "value": f"{len(entries):,}",
         "note": f"{len(writes)} change{'s' if len(writes) != 1 else ''}, the rest reads"},
        {"label": "Changes blocked", "value": f"{len(blocked):,}",
         "note": f"{len(revoked)} while AI access was revoked" if revoked else "outside the rules"},
        {"label": "Approved by a person", "value": f"{len(approved):,}",
         "note": "on the approval page, not in the AI chat"},
        {"label": "PLCs behind the fence", "value": str(len(plcs)),
         "note": ", ".join(plcs) or "none yet"},
    ]
    items = [{"pk": pk, "sk": "SUMMARY", "updatedAt": last, "tiles": tiles}]
    for i, e in enumerate(entries[-MAX_EVENTS:]):
        title, status, level = describe(e)
        items.append({"pk": pk, "sk": f"EVENT#{e.get('time', '')}#{i:04d}", "time": e.get("time", ""),
                      "title": title, "detail": e.get("reason", ""), "status": status, "level": level})
    return items


def write(company, items):
    import boto3
    from boto3.dynamodb.conditions import Key

    table = boto3.resource("dynamodb").Table(TABLE)
    pk = f"{company}#{PRODUCT}"
    old, kwargs = [], {"KeyConditionExpression": Key("pk").eq(pk), "ProjectionExpression": "pk, sk"}
    while True:
        page = table.query(**kwargs)
        old += page["Items"]
        if "LastEvaluatedKey" not in page:
            break
        kwargs["ExclusiveStartKey"] = page["LastEvaluatedKey"]
    with table.batch_writer() as batch:
        for o in old:
            batch.delete_item(Key={"pk": o["pk"], "sk": o["sk"]})
    with table.batch_writer() as batch:
        for item in items:
            batch.put_item(Item=item)
    print(f"Replaced {len(old)} old rows with {len(items)} rows for {pk}.")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--company", required=True, help="Cognito custom:company of the account, e.g. demo")
    src = p.add_mutually_exclusive_group(required=True)
    src.add_argument("--log", help="path to fence_log.jsonl")
    src.add_argument("--demo", action="store_true", help="use the built-in demo log")
    p.add_argument("--dry-run", action="store_true", help="print the rows, write nothing")
    a = p.parse_args()
    if not re.fullmatch(r"[a-z0-9-]{1,64}", a.company):
        sys.exit("Company must be lowercase letters, digits or dashes (max 64).")
    items = build_items(a.company, demo_log() if a.demo else read_log(a.log))
    if a.dry_run:
        print(json.dumps(items, indent=2))
    else:
        write(a.company, items)


if __name__ == "__main__":
    main()
