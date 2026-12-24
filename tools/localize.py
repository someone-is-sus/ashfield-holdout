# Points assets/index.html at the bundled fonts instead of Google Fonts.
import re
p = 'assets/index.html'
s = open(p, encoding='utf-8').read()
s = re.sub(r'<link rel="preconnect"[^>]*>\n?', '', s)
s = re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^"]*">', '<link rel="stylesheet" href="fonts.css">', s)
open(p, 'w', encoding='utf-8', newline='\n').write(s)
