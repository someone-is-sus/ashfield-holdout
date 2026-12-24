"""Prints the UDID of an available iPhone simulator on the newest iOS runtime (CI launch check).
Usage: python3 pick_sim.py runtimes.json devices.json
Prints nothing and exits 0 if none is found; the caller treats that as a tooling warning."""
import json, re, sys

def ver(s):
    return [int(x) for x in re.findall(r"\d+", s or "")] or [0]

def main():
    try:
        runtimes = json.load(open(sys.argv[1])).get("runtimes", [])
    except Exception:
        runtimes = []
    try:
        devices = json.load(open(sys.argv[2])).get("devices", {})
    except Exception:
        devices = {}
    ios = [r for r in runtimes if isinstance(r, dict) and r.get("isAvailable", True)
           and (r.get("platform") == "iOS" or str(r.get("name", "")).startswith("iOS "))]
    ios.sort(key=lambda r: ver(r.get("version")), reverse=True)
    order = [r.get("identifier") for r in ios if r.get("identifier")]
    # Fall back to every device list, newest-looking key first
    order += sorted((k for k in devices if k not in order), key=lambda k: ver(k.rsplit(".", 1)[-1]), reverse=True)
    for key in order:
        for d in devices.get(key) or []:
            if isinstance(d, dict) and str(d.get("name", "")).startswith("iPhone") and d.get("isAvailable", True) and d.get("udid"):
                print(d["udid"])
                return

try:
    main()
except Exception as e:  # never break the build because of this helper
    print(f"pick_sim: {e}", file=sys.stderr)
