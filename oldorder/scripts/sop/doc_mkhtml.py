"""汎用の社内資料スタイル（表あり・見出しは左寄せ）。SOPは mkhtml.py を使う。"""
import sys, markdown
CSS = """
body { font-family: 'IPAPGothic','IPAGothic',sans-serif; font-size: 10.5pt;
       line-height: 1.75; color: #111; margin: 0; }
h1 { font-size: 16pt; margin: 22px 0 10px; padding-bottom: 6px;
     border-bottom: 2px solid #111; break-after: avoid; }
h1:first-child { margin-top: 0; }
h2 { font-size: 13pt; margin: 18px 0 8px; break-after: avoid; }
h3 { font-size: 11.5pt; margin: 14px 0 6px; break-after: avoid; }
p { margin: 6px 0; }
ul, ol { margin: 6px 0; padding-left: 22px; }
li { margin: 2px 0; }
table { border-collapse: collapse; width: 100%; margin: 10px 0;
        font-size: 9.5pt; break-inside: avoid; }
th, td { border: 1px solid #bbb; padding: 5px 8px; text-align: left;
         vertical-align: top; }
th { background: #f2f2f2; font-weight: bold; }
code { background: #f4f4f4; padding: 1px 4px; border-radius: 3px; font-size: 9.5pt; }
pre { background: #f6f6f6; border: 1px solid #ddd; border-radius: 4px;
      padding: 10px 12px; white-space: pre-wrap; word-break: break-all;
      font-size: 9.5pt; line-height: 1.6; break-inside: avoid; }
pre code { background: none; padding: 0; }
blockquote { margin: 10px 0; padding: 8px 12px; background: #fff6f6;
             border-left: 4px solid #c00; }
blockquote p { margin: 2px 0; }
hr { border: 0; border-top: 1px solid #ddd; margin: 18px 0; }
"""
body = markdown.markdown(open(sys.argv[1], encoding='utf-8').read(),
                         extensions=['tables', 'fenced_code', 'sane_lists'])
open(sys.argv[2], 'w', encoding='utf-8').write(
    '<!doctype html><html><head><meta charset="utf-8"><style>' + CSS +
    '</style></head><body>' + body + '</body></html>')
