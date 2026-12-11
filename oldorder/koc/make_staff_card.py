#!/usr/bin/env python3
"""店舗スタッフ用カード（レジに貼るA4）を生成する

使い方:
  python3 make_staff_card.py

出力: 店舗スタッフ用カード_クーポン照合.pdf （A4縦1枚）

合言葉は意図的に載せていない。お客様から見える場所に貼るため。
"""
import base64, io, os, subprocess, segno

URL = "https://script.google.com/macros/s/AKfycbyRfCz043rt2wpE6Gijr4ra3FVW6Kw8Cfr8XuxAZglwkG1g-7m-XSD8inR7gdBdDxlYxQ/exec"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "店舗スタッフ用カード_クーポン照合.pdf")
TMP = "/tmp/claude-0/s/813368563657/scratchpad/staffcard.html"

buf = io.BytesIO()
segno.make(URL, error='h').save(buf, kind='png', scale=12, border=2)
QR = base64.b64encode(buf.getvalue()).decode()

HTML = """<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<style>
@page { size: A4 portrait; margin: 0; }
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Noto Sans CJK JP","Noto Sans JP","Hiragino Sans",sans-serif;
     width:210mm;height:297mm;padding:12mm 12mm 10mm;color:#111;display:flex;flex-direction:column}
.tag{display:inline-block;background:#111;color:#fff;font-size:10pt;font-weight:800;
     letter-spacing:3px;padding:1.6mm 4mm}
.h1{font-size:30pt;font-weight:900;line-height:1.15;margin-top:4mm;letter-spacing:-0.5px}
.lead{font-size:11pt;font-weight:600;margin-top:3mm;line-height:1.6;color:#333}
.row{display:flex;gap:6mm;margin-top:7mm;align-items:flex-start}
.qrbox{width:52mm;flex:none;text-align:center}
.qrbox img{width:50mm;height:50mm;display:block}
.qrbox .cap{font-size:8.5pt;font-weight:700;margin-top:1.5mm;line-height:1.4}
.steps{flex:1}
.step{display:flex;gap:3.5mm;padding:2.6mm 0;border-bottom:1px solid #ddd}
.step:last-child{border-bottom:none}
.step .n{font-size:15pt;font-weight:900;width:7mm;flex:none;line-height:1.25}
.step .t{font-size:11.5pt;font-weight:700;line-height:1.45}
.step .t small{display:block;font-size:9.5pt;font-weight:500;color:#444;margin-top:0.8mm;line-height:1.45}
.warn{border:2.6px solid #111;padding:5mm;margin-top:7mm}
.warn .wh{font-size:14pt;font-weight:900}
.warn ul{margin:2.5mm 0 0 5mm}
.warn li{font-size:11pt;font-weight:700;line-height:1.65}
.warn li span{font-weight:500;color:#333}
.two{display:flex;gap:5mm;margin-top:6mm}
.card{flex:1;border:1.6px solid #111;padding:4mm}
.card .ch{font-size:11.5pt;font-weight:900;border-bottom:1.6px solid #111;padding-bottom:1.5mm}
.card p{font-size:9.8pt;line-height:1.6;margin-top:2.2mm}
.foot{margin-top:auto;border-top:1.6px solid #111;padding-top:3mm;
      font-size:9pt;color:#555;display:flex;justify-content:space-between}
b.k{background:#111;color:#fff;padding:0 1.5mm}
</style></head><body>

<div><span class="tag">STAFF ONLY</span></div>
<div class="h1">投稿クーポンの<br>レジでの通し方</div>
<div class="lead">お客様が30%OFFのコードを持ってこられたときの手順です。<br>
このページを通さずに値引きを入れないでください。</div>

<div class="row">
  <div class="qrbox">
    <img src="data:image/png;base64,__QR__">
    <div class="cap">照合ページ<br>カメラで読み取る</div>
  </div>
  <div class="steps">
    <div class="step"><div class="n">1</div><div class="t">お客様にコードを見せてもらう
      <small>DMかメールの画面。<b class="k">OO-KOC-○○○○</b> の形です</small></div></div>
    <div class="step"><div class="n">2</div><div class="t">合言葉を入れてロックを解除
      <small>店長から聞いてください。お客様には見せないこと</small></div></div>
    <div class="step"><div class="n">3</div><div class="t">コードを入れて「確認する」
      <small>小文字・スペースが混ざっていても大丈夫です</small></div></div>
    <div class="step"><div class="n">4</div><div class="t">「使えます」なら店舗と自分の名前を入れて「使用済みにする」</div></div>
    <div class="step"><div class="n">5</div><div class="t">そのあとスマレジで <b class="k">小計割引 30%</b> を入力
      <small>順番を逆にしないこと。単品値引きや金額指定は使いません</small></div></div>
  </div>
</div>

<div class="warn">
  <div class="wh">この3つが出たら、値引きをしないでください</div>
  <ul>
    <li>使用済みです　<span>… すでに使われたコードです</span></li>
    <li>有効期限が切れています　<span>… 発行から3か月を過ぎています</span></li>
    <li>見つかりません　<span>… 打ち間違いか、発行されていないコードです</span></li>
  </ul>
  <p style="font-size:10.5pt;font-weight:700;margin-top:3mm;line-height:1.6">
  お客様には「確認が取れなかったので、こちらで調べてご連絡します」とお伝えし、統括に連絡してください。
  その場で判断しないでください。</p>
</div>

<div class="two">
  <div class="card">
    <div class="ch">ページが開かないとき</div>
    <p>店舗のWi-Fiが不調なら、自分のスマホの回線で開いてください。アプリは要りません。</p>
    <p>それでも開かないときは、<b>その場では値引きを通してください。</b>お客様をレジで待たせないことを優先します。</p>
    <p>コード・日付・店舗・自分の名前をメモに残し、統括に連絡してください。</p>
  </div>
  <div class="card">
    <div class="ch">よくある質問</div>
    <p><b>他の割引と一緒に使える？</b><br>使えません。併用は不可です。</p>
    <p><b>ご家族が代わりに使える？</b><br>使えます。コードをお持ちであれば問題ありません。</p>
    <p><b>2枚持っている</b><br>1回のお会計で使えるのは1枚だけです。</p>
  </div>
</div>

<div class="foot"><span>OLD ORDER ｜ 投稿クーポン 店舗スタッフ用</span><span>2026年12月</span></div>
</body></html>"""

open(TMP, "w", encoding="utf-8").write(HTML.replace("__QR__", QR))
subprocess.run(["/opt/pw-browsers/chromium", "--headless", "--no-sandbox", "--disable-gpu",
                "--no-pdf-header-footer", "--print-to-pdf=" + OUT, TMP],
               check=True, capture_output=True)
print("生成:", OUT)
