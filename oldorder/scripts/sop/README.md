# SOPのPDF化

SOPのmdをPDFにする。見出し・フッター（OLD ORDER ｜ Internal Use Only）は
インフルエンサー協業SOPの体裁に合わせてある。

```
python3 -I mkhtml.py <入力.md> /tmp/sop.html
node topdf.js /tmp/sop.html <出力.pdf>
```

- `pip install markdown` が必要
- 日本語は IPAGothic。明朝はこの環境に入っていない
- mdの見出しは `#` タイトル / `##` 日本語版 / `###` 各セクション
