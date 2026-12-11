#!/usr/bin/env python3
"""応募フォームの見た目プレビューを作る（中身確認用）

create_koc_form.gs が作るフォームを、お客様に見える形で再現したもの。
フォーム本体を作る前に中身を確認するための資料。

使い方: python3 make_form_preview.py
出力:   KOC応募フォーム_プレビュー.pdf
"""
import os, subprocess, html as H

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "KOC応募フォーム_プレビュー.pdf")
TMP = "/tmp/claude-0/s/813368563657/scratchpad/formprev.html"

DESC = """OLD ORDERでご購入いただいた商品を動画で投稿してくださった方に、
次回のお買い物で使える 30%OFFクーポン（有効期限3か月・割引の上限なし）をお渡しします。
クーポンはお一人につき1枚です。InstagramとTikTokの両方に投稿いただいた場合も1枚となります。

────────────────────
■ 応募の流れ
────────────────────
1. 商品が写った動画を投稿する（Instagramリール／TikTok どちらでも）
2. 指定のアカウントをタグ付けする
　 ・店舗でご購入の方 … 購入された店舗 ＋ @oldorder_japan
　 ・オンラインでご購入の方 … @oldorder_japan のみ
3. このフォームから応募する
4. 1週間以内にメールでクーポンをお送りします

★タグ付けがないと、こちらで投稿を確認できません。
　確認できない場合はクーポンをお渡しできませんので、必ずタグ付けをお願いします。
　投稿は、このフォームにご記入いただいたあとで大丈夫です。

────────────────────
■ 投稿について
────────────────────
内容は自由です。良いことを書いていただく必要はありません。
率直な感想をそのままご投稿ください。

────────────────────
■ 参考（こんな感じの投稿をいただいています）
────────────────────
　1. https://vt.tiktok.com/ZSsQJgKau/
　2. https://vt.tiktok.com/ZSG2eM9wJ/
　3. https://youtu.be/6XXW9CB_aDk
※あくまで参考です。真似する必要はありません。

────────────────────
■ 投稿の二次利用について
────────────────────
ご応募いただいた投稿は、株式会社マニアジャパン（以下、「当社」）の
広告・SNS・ウェブサイト・店頭等で
利用させていただく場合があります。詳しい条件はフォーム内に記載しています。

────────────────────
■ 個人情報の取り扱い
────────────────────
ご入力いただいた情報は、次の目的にのみ使用します。
　・クーポンの発行とお送り
　・応募内容の確認とご連絡
　・投稿の二次利用についてのご連絡
　・未成年者の応募における親権者（法定代理人）の同意確認
法令に基づく場合を除き、第三者には提供しません。"""

SECTION_HELP = """以下の内容をご確認のうえ、ご承諾いただける場合は「承諾する」をお選びください。

【利用するもの】ご応募いただいた投稿の映像・画像・音声・本文
【利用する人】株式会社マニアジャパンおよび当社が委託する事業者
【利用する場所】当社の広告（SNS広告・ウェブ広告を含む）、公式SNS、
　　　　　　　　ウェブサイト、オンラインストア、店頭の映像・印刷物、展示会
【利用する期間】ご応募の日から1年間
【編集について】長さの調整、トリミング、文字やロゴの追加など、
　　　　　　　　内容の趣旨を変えない範囲での編集を行う場合があります
【対価】このクーポン以外のお支払いはありません
【取りやめ】ご連絡いただければ、以後の新規利用は停止します。
　　　　　　ただし、すでに公開・配信済みのものは停止までにお時間をいただきます。"""

# (種類, 設問, 補足, 選択肢, 必須)
PAGE1 = [
    ("email", "メールアドレス", "Googleフォームが自動で収集します", [], True),
    ("text", "お名前", "クーポンのお届け先の確認に使用します", [], True),
    ("list", "ご購入いただいた店舗", "", ["原宿明治通り店", "裏原店", "大阪南堀江店",
                                  "名古屋PARCO店", "オンラインストア（EC）"], True),
    ("date", "ご購入日", "", [], True),
    ("text", "ご購入いただいた商品名", "例）Turbo GT / White Silver", [], True),
    ("radio", "投稿するSNS", "両方に投稿いただいた場合も、クーポンは1枚です",
     ["Instagram（リール）", "TikTok", "両方"], True),
    ("text", "投稿するアカウント名（@から入力してください）",
     "このアカウントからのご投稿を探します。お間違いのないようご記入ください。\n例）@oldorder_taro",
     [], True),
    ("section", "投稿の二次利用について", SECTION_HELP, [], False),
    ("radio", "上記の二次利用に承諾いただけますか", "", ["承諾する", "承諾しない"], True),
    ("para", "二次利用について、ご希望や条件があればご記入ください",
     "例）顔が写っている部分は使わないでほしい　など", [], False),
    ("radio", "投稿に、ご本人以外の方が写る予定はありますか", "",
     ["写らない", "写る（その方から二次利用の同意をもらう）",
      "写る（まだ同意をもらっていない）"], True),
    ("radio", "ご年齢", "18歳未満の方は、保護者の方の同意が必要です",
     ["18歳以上　→「最後に」へ", "18歳未満　→「保護者の方の同意について」へ"], True),
]

PAGE2 = [
    ("text", "保護者の方のお名前",
     "ご記入をもって、保護者の方の同意をいただいたものとして取り扱います", [], True),
]

PAGE3 = [
    ("para", "その他、ご連絡事項があればご記入ください", "", [], False),
]

CTRL = {"text": "（1行の入力欄）", "para": "（複数行の入力欄）", "date": "（日付を選ぶ）",
        "email": "（メールアドレス）"}


def item(kind, title, help_, choices, req, n=None):
    if kind == "section":
        return ('<div class="sec"><div class="sect">%s</div><div class="sech">%s</div></div>'
                % (H.escape(title), H.escape(help_).replace("\n", "<br>")))
    num = '<span class="qn">%s</span>' % n if n else ''
    o = ['<div class="q">']
    o.append('<div class="qt">%s%s%s</div>' % (num, H.escape(title),
             '<span class="req">必須</span>' if req else '<span class="opt">任意</span>'))
    if help_:
        o.append('<div class="qh">%s</div>' % H.escape(help_).replace("\n", "<br>"))
    if choices:
        mark = "■" if kind == "check" else ("▾" if kind == "list" else "○")
        o.append('<div class="ch">' + "".join(
            '<div class="c"><span class="m">%s</span>%s</div>' % (mark, H.escape(c))
            for c in choices) + '</div>')
    else:
        o.append('<div class="ctrl">%s</div>' % CTRL.get(kind, ""))
    o.append('</div>')
    return "".join(o)


def page(label, title, note, items, start):
    o = ['<div class="page"><div class="plabel">%s</div>' % H.escape(label)]
    o.append('<div class="ptitle">%s</div>' % H.escape(title))
    if note:
        o.append('<div class="pnote">%s</div>' % H.escape(note).replace("\n", "<br>"))
    n = start
    for kind, t, h, c, r in items:
        if kind == "section":
            o.append(item(kind, t, h, c, r))
        else:
            o.append(item(kind, t, h, c, r, n)); n += 1
    o.append('</div>')
    return "".join(o), n


body = []
b, n = page("ページ 1 ／ 全員に表示", "OLD ORDER 投稿クーポン 応募フォーム", DESC, PAGE1, 1)
body.append(b)
b, n = page("ページ 2 ／ 「18歳未満」を選んだ方だけに表示", "保護者の方の同意について",
            "18歳未満の方のご応募には、保護者の方（親権者）の同意が必要です。\n"
            "\n"
            "下の欄に保護者の方のお名前をご記入いただくことで、\n"
            "保護者の方が次の2つに同意されたものとして取り扱います。\n"
            "　・このキャンペーンへのご応募\n"
            "　・ご投稿の二次利用（前のページに記載した条件のとおり）\n"
            "\n"
            "必ず保護者の方にご確認のうえ、ご記入ください。\n"
            "お名前のご記入がない場合、クーポンのお渡しとご投稿の利用はいたしません。", PAGE2, n)
body.append(b)
b, n = page("ページ 3 ／ 全員に表示", "最後に", "", PAGE3, n)
body.append(b)

body.append("""<div class="page"><div class="plabel">送信後に表示される画面</div>
<div class="ptitle">ご応募ありがとうございました。</div>
<div class="pnote">このあとご投稿いただく際は、タグ付けを忘れずにお願いします。<br>
　・店舗でご購入の方 … 購入された店舗 ＋ @oldorder_japan<br>
　・オンラインでご購入の方 … @oldorder_japan のみ<br><br>
タグ付けがないと投稿を確認できず、クーポンをお渡しできません。<br><br>
投稿を確認でき次第、1週間以内にご登録のメールアドレスへクーポンをお送りします。</div></div>""")

HTML = """<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>
@page{size:A4 portrait;margin:14mm 13mm 16mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Noto Sans CJK JP","Noto Sans JP","Hiragino Sans",sans-serif;color:#111;font-size:10pt}
.head{border-bottom:2.4px solid #111;padding-bottom:3mm;margin-bottom:6mm}
.head h1{font-size:19pt;font-weight:900}
.head p{font-size:9.5pt;color:#444;margin-top:1.6mm;line-height:1.6}
.page{border:1.8px solid #111;padding:5mm;margin-bottom:6mm}
.plabel{display:inline-block;background:#111;color:#fff;font-size:8.5pt;font-weight:800;
        letter-spacing:1.5px;padding:1.2mm 3mm}
.ptitle{font-size:15pt;font-weight:900;margin-top:3mm}
.pnote{font-size:9pt;line-height:1.75;margin-top:2.5mm;color:#333;
       background:#f4f4f4;padding:3.5mm;white-space:normal}
.q{border-top:1px solid #ddd;padding:3mm 0 2.6mm;break-inside:avoid}
.qt{font-size:11pt;font-weight:800;line-height:1.45}
.qn{display:inline-block;min-width:6mm;color:#777}
.req{font-size:7.5pt;font-weight:800;color:#fff;background:#111;padding:0.5mm 1.6mm;
     margin-left:2mm;vertical-align:1.2mm}
.opt{font-size:7.5pt;font-weight:700;color:#666;border:1px solid #bbb;padding:0.4mm 1.6mm;
     margin-left:2mm;vertical-align:1.2mm}
.qh{font-size:8.8pt;color:#555;margin-top:1.2mm;line-height:1.55}
.ch{margin-top:2mm}
.c{font-size:9.8pt;line-height:1.75;padding-left:1mm}
.c .m{display:inline-block;width:5mm;color:#444}
.ctrl{font-size:8.8pt;color:#888;margin-top:1.5mm;border-bottom:1.4px solid #ccc;
      padding-bottom:1.5mm;width:62mm}
.sec{border-top:1px solid #ddd;margin-top:3mm;padding-top:3mm;break-inside:avoid}
.sect{font-size:12pt;font-weight:900}
.sech{font-size:9pt;line-height:1.75;margin-top:2mm;background:#f4f4f4;padding:3.5mm}
</style></head><body>
<div class="head"><h1>KOC投稿クーポン　応募フォーム プレビュー</h1>
<p>create_koc_form.gs が作るフォームを、お客様に見える形で再現したものです。
フォーム本体の作成前に中身を確認するための資料で、これ自体は回答できません。<br>
2026年12月11日 ／ メールアドレスはGoogleフォームが自動で収集します</p></div>
__BODY__
</body></html>"""

open(TMP, "w", encoding="utf-8").write(HTML.replace("__BODY__", "".join(body)))
subprocess.run(["/opt/pw-browsers/chromium", "--headless", "--no-sandbox", "--disable-gpu",
                "--no-pdf-header-footer", "--print-to-pdf=" + OUT, TMP],
               check=True, capture_output=True)
print("生成:", OUT)
