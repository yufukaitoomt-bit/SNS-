#!/usr/bin/env python3
"""KOC投稿キャンペーンの店内POPを生成する

使い方:
  python3 make_pop.py                      # QRなし（プレースホルダ）
  python3 make_pop.py "https://docs.google.com/forms/d/e/.../viewform"   # QR入り

出力: 店内POP_投稿クーポン.pdf （A4縦1枚）
"""
import sys, subprocess, base64, io, os

URL = sys.argv[1] if len(sys.argv) > 1 else ""
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "店内POP_投稿クーポン.pdf")
TMP = "/tmp/claude-0/pop_build.html" if os.path.isdir("/tmp/claude-0") else "/tmp/pop_build.html"

if URL:
    import segno
    buf = io.BytesIO()
    segno.make(URL, error='h').save(buf, kind='png', scale=12, border=2)
    qr = '<img src="data:image/png;base64,%s" style="width:46mm;height:46mm">' % \
         base64.b64encode(buf.getvalue()).decode()
    cap = '<div class="qrcap">スマホのカメラで読み取ってください</div>'
else:
    qr = '<div class="qrph">QRコード<br><span>（フォーム作成後に差し替え）</span></div>'
    cap = '<div class="qrcap">※フォームのURLが決まったら差し替えます</div>'

HTML = """<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<style>
@page { size: A4 portrait; margin: 0; }
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Noto Sans CJK JP","Noto Sans JP","Hiragino Sans",sans-serif;
     width:210mm;height:297mm;padding:14mm 13mm;color:#111;display:flex;flex-direction:column}
.eyebrow{font-size:11pt;letter-spacing:5px;font-weight:700;color:#555}
.h1{font-size:46pt;font-weight:900;line-height:1.1;letter-spacing:-1px;margin-top:3mm}
.h1 em{font-style:normal;background:#111;color:#fff;padding:0 4mm;display:inline-block}
.sub{font-size:13pt;font-weight:600;margin-top:5mm;line-height:1.7}
.steps{display:flex;gap:4mm;margin-top:9mm}
.step{flex:1;border:2.4px solid #111;padding:4mm 3.5mm;display:flex;flex-direction:column}
.step .n{font-size:22pt;font-weight:900;line-height:1}
.step .t{font-size:11.5pt;font-weight:800;margin-top:2mm;line-height:1.35}
.step .d{font-size:8.6pt;margin-top:2mm;line-height:1.6;color:#333}
.tagbox{border:2.4px solid #111;background:#f3f3f3;margin-top:7mm;padding:4.5mm 5mm}
.tagbox .cap{font-size:10.5pt;font-weight:800;margin-bottom:2.5mm}
.tagrow{display:flex;gap:5mm}
.tagrow div{flex:1;font-size:10pt;line-height:1.7}
.tagrow b{font-size:11pt}
.bottom{display:flex;gap:7mm;margin-top:auto;align-items:center}
.coupon{flex:1;border:3px solid #111;padding:5mm}
.coupon .lab{font-size:10pt;font-weight:700;letter-spacing:2px;color:#555}
.coupon .big{font-size:40pt;font-weight:900;line-height:1.05;margin-top:1mm}
.coupon .cond{font-size:9pt;margin-top:3mm;line-height:1.75}
.qrwrap{width:50mm;text-align:center}
.qrph{width:46mm;height:46mm;border:2.4px dashed #999;display:flex;flex-direction:column;
      align-items:center;justify-content:center;font-size:11pt;font-weight:700;color:#888;margin:0 auto}
.qrph span{font-size:7.5pt;font-weight:400}
.qrcap{font-size:7.6pt;margin-top:2mm;line-height:1.5;color:#444}
.note{font-size:8pt;color:#444;margin-top:6mm;line-height:1.75;border-top:1px solid #bbb;padding-top:3mm}
.pr{font-weight:800;color:#111}
.tagwarn{font-size:9pt;font-weight:800;margin-top:2.5mm;padding-top:2.2mm;border-top:1px solid #999}
</style></head><body>
  <div class="eyebrow">OLD ORDER</div>
  <div class="h1">投稿して<br><em>30%OFF</em></div>
  <div class="sub">買っていただいた1足を、動画に上げてください。<br>
  次回のお買い物で使える30%OFFクーポンをお送りします。</div>

  <div class="steps">
    <div class="step"><div class="n">1</div><div class="t">この場で<br>応募する</div>
      <div class="d">右のQRからフォームにご記入ください。1〜2分で終わります。</div></div>
    <div class="step"><div class="n">2</div><div class="t">あとで動画を<br>投稿する</div>
      <div class="d">Instagramのリール／TikTok どちらでも。商品が写っていればOK、内容は自由です。</div></div>
    <div class="step"><div class="n">3</div><div class="t">タグを<br>つける</div>
      <div class="d">下のとおりにタグ付けしてください。確認でき次第クーポンをお送りします。</div></div>
  </div>

  <div class="tagbox">
    <div class="cap">タグ付けするアカウント</div>
    <div class="tagrow">
      <div>店舗で買った方<br><b>この店舗のアカウント ＋ @oldorder_japan</b></div>
      <div>オンラインで買った方<br><b>@oldorder_japan のみ</b></div>
    </div>
    <div class="tagwarn">タグ付けがないと投稿を見つけられず、クーポンをお渡しできません。</div>
  </div>

  <div class="bottom">
    <div class="coupon">
      <div class="lab">COUPON</div>
      <div class="big">30%OFF</div>
      <div class="cond">次回のお買い物で使えます<br>
      有効期限 発行から3か月／割引の上限はありません<br>
      他の割引との併用はできません／おひとり様 月1枚まで<br>
      両方のSNSに投稿された場合もクーポンは1枚です</div>
    </div>
    <div class="qrwrap">QRPLACE CAPPLACE</div>
  </div>

  <div class="note">
    いただいた投稿は、当社の広告・SNS・ウェブサイト・店頭などで使わせていただく場合があります（フォームで承諾をいただきます）。<br>
    内容は自由です。良いことを書いていただく必要はありません。率直な感想をそのままご投稿ください。
  </div>
</body></html>"""

HTML = HTML.replace("QRPLACE", qr).replace("CAPPLACE", cap)
open(TMP, "w", encoding="utf-8").write(HTML)
subprocess.run(["/opt/pw-browsers/chromium", "--headless", "--disable-gpu", "--no-sandbox",
                "--no-pdf-header-footer", "--print-to-pdf=" + OUT, "file://" + TMP],
               check=True, capture_output=True)
print("生成:", OUT)
