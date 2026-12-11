/**
 * OLD ORDER KOC投稿キャンペーン 応募フォーム生成
 * script.google.com に貼り付けて createKocForm() を実行
 *
 * ★実行前に下の REF_URLS を実際のリール3本のURLに差し替えてください
 */

const REF_URLS = [
  'https://vt.tiktok.com/ZSsQJgKau/',
  'https://www.instagram.com/reel/YYYYYYYYYYY/',
  'https://www.instagram.com/reel/ZZZZZZZZZZZ/'
];

const SHOPS = [
  '原宿明治通り店',
  '裏原店',
  '大阪南堀江店',
  '名古屋PARCO店',
  '大阪POPUP',
  'オンラインストア（EC）'
];

function createKocForm() {
  const form = FormApp.create('OLD ORDER 投稿クーポン 応募フォーム');

  form.setDescription(
    'OLD ORDERでご購入いただいた商品を動画で投稿してくださった方に、\n' +
    '次回のお買い物で使える 30%OFFクーポン（上限10,000円・有効期限3か月）をお渡しします。\n' +
    '\n' +
    '────────────────────\n' +
    '■ 応募の流れ\n' +
    '────────────────────\n' +
    '1. 商品が写った動画を投稿する（Instagramリール／TikTok どちらでも）\n' +
    '2. 指定のアカウントをタグ付けする\n' +
    '　 ・店舗でご購入の方 … 購入された店舗 ＋ @oldorder_japan\n' +
    '　 ・オンラインでご購入の方 … @oldorder_japan のみ\n' +
    '3. このフォームから応募する\n' +
    '4. 1週間以内にメールでクーポンをお送りします\n' +
    '\n' +
    '────────────────────\n' +
    '■ 投稿について\n' +
    '────────────────────\n' +
    '内容は自由です。良いことを書いていただく必要はありません。\n' +
    '率直な感想をそのままご投稿ください。\n' +
    '\n' +
    '────────────────────\n' +
    '■ 参考（こんな感じの投稿をいただいています）\n' +
    '────────────────────\n' +
    REF_URLS.map(function (u, i) { return '　' + (i + 1) + '. ' + u; }).join('\n') + '\n' +
    '※あくまで参考です。真似する必要はありません。\n' +
    '\n' +
    '────────────────────\n' +
    '■ 投稿の二次利用について\n' +
    '────────────────────\n' +
    'ご応募いただいた投稿は、株式会社マニアジャパン（以下、「当社」）の\n' +
    '広告・SNS・ウェブサイト・店頭等で\n' +
    '利用させていただく場合があります。詳しい条件はフォーム内に記載しています。\n' +
    '\n' +
    '────────────────────\n' +
    '■ 個人情報の取り扱い\n' +
    '────────────────────\n' +
    'ご入力いただいた情報は、次の目的にのみ使用します。\n' +
    '　・クーポンの発行とお送り\n' +
    '　・応募内容の確認とご連絡\n' +
    '　・投稿の二次利用についてのご連絡\n' +
    '　・未成年者の応募における親権者（法定代理人）の同意確認\n' +
    '法令に基づく場合を除き、第三者には提供しません。'
  );

  form.setCollectEmail(true);

  // 1. お名前
  form.addTextItem()
      .setTitle('お名前')
      .setHelpText('クーポンのお届け先の確認に使用します')
      .setRequired(true);

  // 2. 購入店舗
  form.addListItem()
      .setTitle('ご購入いただいた店舗')
      .setChoiceValues(SHOPS)
      .setRequired(true);

  // 3. 購入日
  form.addDateItem()
      .setTitle('ご購入日')
      .setRequired(true);

  // 4. 商品名
  form.addTextItem()
      .setTitle('ご購入いただいた商品名')
      .setHelpText('例）Turbo GT / White Silver')
      .setRequired(true);

  // 5. 投稿先
  form.addMultipleChoiceItem()
      .setTitle('投稿したSNS')
      .setChoiceValues(['Instagram（リール）', 'TikTok', '両方'])
      .setRequired(true);

  // 6. アカウント
  form.addTextItem()
      .setTitle('投稿したアカウント名（@から入力してください）')
      .setHelpText('例）@oldorder_taro')
      .setRequired(true);

  // 7. 投稿URL
  form.addTextItem()
      .setTitle('投稿のURL')
      .setHelpText('投稿を開いて「リンクをコピー」「共有」からコピーしたものを貼り付けてください')
      .setRequired(true);

  // 8. タグ付けの確認
  form.addCheckboxItem()
      .setTitle('タグ付けの確認')
      .setHelpText(
        '店舗でご購入の方は2つ、オンラインでご購入の方は @oldorder_japan のみ'
      )
      .setChoiceValues([
        '購入した店舗のアカウントをタグ付けした（店舗購入の方のみ）',
        '@oldorder_japan をタグ付けした'
      ])
      .setRequired(true);

  // 9. 二次利用の承諾
  form.addSectionHeaderItem()
      .setTitle('投稿の二次利用について')
      .setHelpText(
        '以下の内容をご確認のうえ、ご承諾いただける場合は「承諾する」をお選びください。\n' +
        '\n' +
        '【利用するもの】ご応募いただいた投稿の映像・画像・音声・本文\n' +
        '【利用する人】株式会社マニアジャパンおよび当社が委託する事業者\n' +
        '【利用する場所】当社の広告（SNS広告・ウェブ広告を含む）、公式SNS、\n' +
        '　　　　　　　　ウェブサイト、オンラインストア、店頭の映像・印刷物、展示会\n' +
        '【利用する期間】ご応募の日から1年間\n' +
        '【編集について】長さの調整、トリミング、文字やロゴの追加など、\n' +
        '　　　　　　　　内容の趣旨を変えない範囲での編集を行う場合があります\n' +
        '【対価】このクーポン以外のお支払いはありません\n' +
        '【取りやめ】ご連絡いただければ、以後の新規利用は停止します。\n' +
        '　　　　　　ただし、すでに公開・配信済みのものは停止までにお時間をいただきます。'
      );

  form.addMultipleChoiceItem()
      .setTitle('上記の二次利用に承諾いただけますか')
      .setChoiceValues(['承諾する', '承諾しない'])
      .setRequired(true);

  form.addParagraphTextItem()
      .setTitle('二次利用について、ご希望や条件があればご記入ください')
      .setHelpText('例）顔が写っている部分は使わないでほしい　など')
      .setRequired(false);

  // 10. 第三者の写り込み
  form.addMultipleChoiceItem()
      .setTitle('投稿に、ご本人以外の方が写っていますか')
      .setChoiceValues([
        '写っていない',
        '写っている（その方から二次利用の同意をもらっている）',
        '写っている（まだ同意をもらっていない）'
      ])
      .setRequired(true);

  // 11. 年齢（ここで分岐する。このページの最後の設問にすること）
  const ageItem = form.addMultipleChoiceItem()
      .setTitle('ご年齢')
      .setHelpText('18歳未満の方は、保護者の方の同意が必要です')
      .setRequired(true);

  // 12-A. 18歳未満の方だけに表示するページ（どちらも必須）
  const minorPage = form.addPageBreakItem()
      .setTitle('保護者の方の同意について')
      .setHelpText(
        '18歳未満の方のご応募には、保護者の方（親権者）の同意が必要です。\n' +
        '同意が確認できない場合、クーポンのお渡しとご投稿の利用はいたしません。'
      );

  form.addMultipleChoiceItem()
      .setTitle('保護者の方の同意を得ていますか')
      .setChoiceValues(['同意を得ている', 'まだ得ていない'])
      .setRequired(true);

  form.addTextItem()
      .setTitle('保護者の方のお名前')
      .setHelpText('同意をいただいた保護者の方のお名前をご記入ください')
      .setRequired(true);

  // 12-B. 最後のページ（全員）
  const lastPage = form.addPageBreakItem().setTitle('最後に');

  form.addParagraphTextItem()
      .setTitle('その他、ご連絡事項があればご記入ください')
      .setRequired(false);

  // 年齢の回答で行き先を分ける
  ageItem.setChoices([
    ageItem.createChoice('18歳以上', lastPage),
    ageItem.createChoice('18歳未満', minorPage)
  ]);

  // 18歳未満のページを終えたら最後のページへ
  minorPage.setGoToPage(lastPage);

  form.setConfirmationMessage(
    'ご応募ありがとうございました。\n' +
    '内容を確認のうえ、1週間以内にご登録のメールアドレスへクーポンをお送りします。\n' +
    'しばらくお待ちください。'
  );

  // 回答をスプレッドシートへ
  const ss = SpreadsheetApp.create('OLD ORDER 投稿クーポン 応募一覧');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  Logger.log('編集用URL : ' + form.getEditUrl());
  Logger.log('回答用URL : ' + form.getPublishedUrl());
  Logger.log('回答一覧  : ' + ss.getUrl());
}
