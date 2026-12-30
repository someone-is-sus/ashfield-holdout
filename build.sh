#!/bin/bash
# Builds the game from game/p*.js into one page, then the app.
#   bash build.sh html    -> ashfield-holdout.html + assets/ (offline page, for testing in a browser)
#   bash build.sh web     -> the above, copied into the Capacitor app (cap/www); used by the cloud builds
#   bash build.sh         -> the above + Android debug APK from the Capacitor project (AshfieldHoldout-debug.apk)
#   bash build.sh legacy  -> the old hand-built WebView APK (AshfieldHTML.apk)
set -eo pipefail
cd "$(dirname "$0")"
G=game
for f in $G/p1.html $G/p0.js $G/p2.js $G/p8f.js; do [ -s "$f" ] || { echo "build.sh: missing $f" >&2; exit 1; }; done
{ cat $G/p1.html; echo '<script>'; cat $G/p0.js $G/p2.js $G/p3.js $G/p4.js $G/p5.js $G/p5b.js $G/p5c.js $G/p5d.js $G/p6.js $G/p7.js $G/p7b.js $G/p9.js $G/p9b.js $G/p9c.js $G/p7c.js $G/p7g.js $G/p7h.js $G/p8b.js $G/p8.js $G/p8c.js $G/p8d.js $G/p8e.js $G/p8f.js $G/p9d.js $G/p9e.js $G/p9f.js; echo '</script></body></html>'; } > ashfield-holdout.html
sed -n '/^<script>$/,/<\/script>/p' ashfield-holdout.html | sed '1d;$d' > build_chk.js && node --check build_chk.js && rm build_chk.js
[ "$(wc -c < ashfield-holdout.html)" -gt 300000 ] || { echo "build.sh: page is too small, game files missing?" >&2; exit 1; }
echo "JS OK"
sed 's#https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js#three.min.js#' ashfield-holdout.html > assets/index.html
cp dl/three.min.js assets/three.min.js
mkdir -p assets/fonts && cp dl/fonts/*.woff2 assets/fonts/ && cp dl/fonts/fonts.css assets/fonts.css
PY=$(command -v python || command -v python3); $PY tools/localize.py
[ "$1" = "html" ] && exit 0
rm -rf cap/www && mkdir -p cap/www && cp -r assets/* cap/www/
[ "$1" = "web" ] && exit 0
if [ "$1" != "legacy" ]; then
  export JAVA_HOME="${JAVA_HOME:-C:/Users/Vikto/Desktop/AshfieldUE_tools/jdk-21.0.13.1+2}"
  (cd cap && npx cap sync android >/dev/null && cd android && ./gradlew.bat assembleDebug --no-daemon -q)
  cp cap/android/app/build/outputs/apk/debug/app-debug.apk AshfieldHoldout-debug.apk
  echo "APK: $(pwd)/AshfieldHoldout-debug.apk"
  exit 0
fi
BT=$LOCALAPPDATA/Android/Sdk/build-tools/36.0.0; PJ=$LOCALAPPDATA/Android/Sdk/platforms/android-35/android.jar
export JAVA_HOME="C:/Users/Vikto/Desktop/AshfieldUE_tools/jdk-21.0.13.1+2"; JH="/c/Users/Vikto/Desktop/AshfieldUE_tools/jdk-21.0.13.1+2/bin"; export PATH="$JH:$PATH"
rm -rf build && mkdir -p build/cls build/dex
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$PJ" --manifest AndroidManifest.xml -A assets build/res.zip --java build/gen
javac -source 11 -target 11 -nowarn -Xlint:-options -cp "$PJ" -d build/cls src/com/ashfield/html/Main.java $(find build/gen -name '*.java') 2>&1 | grep -v '^Note' || true
"$BT/d8.bat" --release --min-api 24 --lib "$PJ" --output build/dex $(find build/cls -name '*.class')
cp build/base.apk build/unsigned.apk && (cd build/dex && jar uf ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 build/unsigned.apk build/aligned.apk
"$BT/apksigner.bat" sign --ks ~/.android/debug.keystore --ks-pass pass:android --key-pass pass:android --out AshfieldHTML.apk build/aligned.apk
echo "APK: $(pwd)/AshfieldHTML.apk"
