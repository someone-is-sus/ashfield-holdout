#!/bin/bash
cd /home/claude/new
{ cat p1.html; echo '<script>'; cat p2.js p3.js p4.js p5.js p5b.js p6.js p7.js p7b.js p9.js p7c.js p8b.js p8.js; echo '</script></body></html>'; } > ashfield-holdout.html
sed -n '/<script>/,/<\/script>/p' ashfield-holdout.html | sed '1d;$d' > /tmp/chk.js && node --check /tmp/chk.js && echo OK
