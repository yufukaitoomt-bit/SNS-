import sys, os, markdown
CSS = """
body { font-family: 'IPAPGothic','IPAGothic',serif; font-size: 10pt;
       line-height: 1.85; color: #1a1a1a; margin: 0; letter-spacing: 0.02em; }
h1 { font-size: 21pt; font-weight: normal; text-align: center;
     letter-spacing: 0.10em; margin: 0 0 4px; line-height: 1.45; }
h2 { font-size: 15pt; font-weight: normal; text-align: center;
     letter-spacing: 0.10em; margin: 0 0 10px;
     padding-bottom: 14px; border-bottom: 1px solid #44506b; }
body > p:first-of-type { text-align: center; font-size: 9.5pt; color: #333;
     margin: 0 0 26px; letter-spacing: 0.12em; }
hr { display: none; }
h3 { font-size: 12.5pt; font-weight: bold; color: #20304f;
     letter-spacing: 0.06em; margin: 24px 0 8px; break-after: avoid; }
h3 + ul { break-before: avoid; }
ul { margin: 0; padding-left: 19px; }
li { margin: 3.5px 0; padding-left: 2px; text-align: justify; }
li::marker { color: #44506b; font-size: 9pt; }
"""
src = sys.argv[1]
body = markdown.markdown(open(src, encoding='utf-8').read(),
                         extensions=['tables', 'sane_lists'])
open(sys.argv[2], 'w', encoding='utf-8').write(
    '<!doctype html><html><head><meta charset="utf-8"><style>' + CSS +
    '</style></head><body>' + body + '</body></html>')
