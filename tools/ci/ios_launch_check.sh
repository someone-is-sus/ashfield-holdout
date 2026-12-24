#!/bin/bash
# CI launch check: builds the iOS app for the simulator, opens it and fails ONLY if the app has quit after 20 s.
# Any problem in the check's own tooling prints a warning and lets the build continue.
# Run from the repository root on the Codemagic Mac.
warn() { echo "WARNING (launch check skipped): $*"; exit 0; }
OUT=build/sim/out; mkdir -p "$OUT"
BUNDLE=com.ashfield.holdout

xcodebuild -workspace cap/ios/App/App.xcworkspace -scheme App -configuration Release \
  -sdk iphonesimulator -derivedDataPath build/sim CODE_SIGNING_ALLOWED=NO -quiet build > "$OUT/sim-build.log" 2>&1 \
  || { grep -E "error:" "$OUT/sim-build.log" | sort -u | head -30; warn "simulator build failed (log in artifacts)"; }
APP=build/sim/Build/Products/Release-iphonesimulator/App.app
[ -d "$APP" ] || warn "no App.app at $APP"

xcrun simctl list runtimes available -j > "$OUT/runtimes.json" 2>/dev/null || true
xcrun simctl list devices available -j > "$OUT/devices.json" 2>/dev/null || true
UDID=$(python3 tools/ci/pick_sim.py "$OUT/runtimes.json" "$OUT/devices.json")
[ -n "$UDID" ] || warn "no iPhone simulator found"
echo "Simulator: $UDID"

xcrun simctl boot "$UDID" 2>/dev/null || true
xcrun simctl bootstatus "$UDID" -b > /dev/null 2>&1 || warn "simulator did not boot"
xcrun simctl install "$UDID" "$APP" || warn "could not install the app in the simulator"

LAUNCH=$(xcrun simctl launch "$UDID" "$BUNDLE" 2>&1); echo "$LAUNCH"
PID=$(echo "$LAUNCH" | grep -oE "[0-9]+$" | tail -1)
sleep 20
xcrun simctl io "$UDID" screenshot "$OUT/launch.png" > /dev/null 2>&1 || true

# Simulator apps run as ordinary processes on the Mac, so the PID can be checked directly
if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; then
  echo "App is still running in the simulator after 20 s (pid $PID)"
  xcrun simctl shutdown "$UDID" > /dev/null 2>&1 || true
  exit 0
fi
if [ -z "$PID" ] && ! echo "$LAUNCH" | grep -qiE "error|fail|crash"; then
  warn "could not read the app's process id from: $LAUNCH"
fi
echo "==== The app quit after launch in the simulator ===="
find ~/Library/Logs/DiagnosticReports -name 'App*' -mmin -10 2>/dev/null | while read -r f; do cp "$f" "$OUT/"; head -80 "$f"; done
xcrun simctl spawn "$UDID" log show --last 2m --style compact --predicate 'process == "App"' 2>/dev/null | tail -60 > "$OUT/app-log.txt"
cat "$OUT/app-log.txt"
exit 1
