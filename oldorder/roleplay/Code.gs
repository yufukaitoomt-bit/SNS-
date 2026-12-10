/**
 * OLD ORDER ロープレアプリ（C方式：executeAs MYSELF ＋ 合言葉）
 *
 * ■ デプロイ設定
 *   次のユーザーとして実行：自分（MYSELF）
 *   アクセスできるユーザー：Googleアカウントを持つ全員
 *   ※MYSELF なので、録音も記録シートもオーナー（海登さん）の所有になります。
 *   　フォルダを共有している人しか中身を見られません。
 *
 * ■ 合言葉の設定（pushなしで変更できます）
 *   スクリプトエディタ → プロジェクトの設定 → スクリプト プロパティ
 *     プロパティ: PASSCODE    値: 任意の合言葉
 *   または、エディタで setPasscode('あたらしい合言葉') を実行。
 *
 * ■ 合言葉はサーバー側で毎回確認しています
 *   画面のロックだけだと、ブラウザのコンソールから直接関数を呼べてしまうため、
 *   getAppData / uploadChunk / finalizeRecording / saveChecklist すべてで検証しています。
 */

const CONFIG = {
  DRIVE_FOLDER_ID: '1WHvLMAIS07EFAvW57dJ7Vlyiza1kidjk',   // OLD ORDER ロープレ録音
  SHEET_NAME: 'ロープレ記録',
  APP_TITLE: 'OLD ORDER ロープレ'
};

/* ========== 入口 ========== */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(CONFIG.APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1');
}

/* ========== 合言葉 ========== */

function getPass_() {
  return PropertiesService.getScriptProperties().getProperty('PASSCODE') || '';
}

function guard_(pass) {
  const real = getPass_();
  if (!real) throw new Error('合言葉が設定されていません。統括に連絡してください。');
  if (String(pass || '') !== real) {
    Utilities.sleep(1500);          // 総当たり対策
    throw new Error('合言葉が違います');
  }
}

/** 画面のロック解除用 */
function checkPass(pass) {
  guard_(pass);
  return true;
}

/** 合言葉を変えるとき、エディタから実行 */
function setPasscode(code) {
  if (!code) throw new Error('合言葉が空です');
  PropertiesService.getScriptProperties().setProperty('PASSCODE', String(code));
  Logger.log('合言葉を設定しました');
}

/* ========== データ受け渡し ========== */

function getAppData(pass) {
  guard_(pass);
  return {
    personas: PERSONAS,
    modifiers: MODIFIERS,
    checklist: CHECKLIST,
    staffNames: (typeof STAFF_NAMES !== 'undefined') ? STAFF_NAMES : [],
    stores: (typeof STORES !== 'undefined') ? STORES : [],
    starts: (typeof STARTS !== 'undefined') ? STARTS : [],
    folderReady: !!CONFIG.DRIVE_FOLDER_ID
  };
}

/* ========== 録音の保存 ========== */

function uploadChunk(pass, sessionId, index, b64) {
  guard_(pass);
  const tmp = tempFolder_();
  const bytes = Utilities.base64Decode(b64);
  tmp.createFile(Utilities.newBlob(bytes, 'application/octet-stream',
      'rp_' + sessionId + '_' + padNum_(index) + '.part'));
  return true;
}

function finalizeRecording(pass, sessionId, totalChunks, meta) {
  guard_(pass);
  if (!CONFIG.DRIVE_FOLDER_ID) throw new Error('保存先フォルダが設定されていません。統括に連絡してください。');

  const tmp = tempFolder_();
  let bytes = [];
  for (let i = 0; i < totalChunks; i++) {
    const name = 'rp_' + sessionId + '_' + padNum_(i) + '.part';
    const it = tmp.getFilesByName(name);
    if (!it.hasNext()) throw new Error('録音データの一部が見つかりません（' + name + '）');
    const f = it.next();
    bytes = bytes.concat(f.getBlob().getBytes());
    f.setTrashed(true);
  }

  const ext = (meta && meta.ext) ? meta.ext : 'webm';
  const mime = (meta && meta.mime) ? meta.mime : 'audio/webm';
  const name = [
    fmtDate_(new Date()),
    (meta && meta.store) ? meta.store : '',
    (meta && meta.staff) ? meta.staff : '名前未入力',
    (meta && meta.persona) ? meta.persona.replace(/[\/\\]/g, '_') : ''
  ].filter(String).join('_') + '.' + ext;

  const file = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID)
                       .createFile(Utilities.newBlob(bytes, mime, name));
  return { url: file.getUrl(), name: file.getName(), id: file.getId(), bytes: bytes.length };
}

function tempFolder_() {
  const root = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
  const it = root.getFoldersByName('_tmp');
  return it.hasNext() ? it.next() : root.createFolder('_tmp');
}

function padNum_(n) { return ('000' + n).slice(-4); }

/* ========== チェックシートの保存 ========== */

function saveChecklist(pass, p) {
  guard_(pass);
  const sh = sheet_();
  const scores = (p && p.scores) ? p.scores : [];
  const total = scores.reduce(function (a, b) { return a + (Number(b) || 0); }, 0);
  const max = CHECKLIST.reduce(function (a, c) { return a + c.items.length; }, 0) * 3;

  sh.appendRow([new Date(), p.date || '', p.staff || '', p.store || '', p.trainer || '',
                p.persona || '', p.modifier || '', p.start || '',
                total, max, (max ? Math.round(total / max * 1000) / 10 : ''),
                p.good || '', p.improve || '', p.next || '',
                p.audioUrl || '', p.audioName || '']
               .concat(scores));
  return { ok: true, total: total, max: max, url: sh.getParent().getUrl() };
}

function sheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id).getSheets()[0]; } catch (e) { id = null; }
  }
  const ss = SpreadsheetApp.create(CONFIG.SHEET_NAME);
  props.setProperty('SHEET_ID', ss.getId());
  const sh = ss.getSheets()[0];
  const head = ['保存日時', '実施日', 'スタッフ名', '実施店舗', 'ロープレ担当者', 'お客様設定', '追加設定', '開始タイミング',
                '合計', '満点', '達成率(%)', '良かった点', '改善が必要な点', '次回意識すること',
                '録音URL', '録音ファイル名'];
  CHECKLIST.forEach(function (c) {
    c.items.forEach(function (it, i) { head.push(c.no + '-' + (i + 1) + ' ' + it); });
  });
  sh.appendRow(head);
  sh.setFrozenRows(1);
  if (CONFIG.DRIVE_FOLDER_ID) {
    try { DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID).addFile(DriveApp.getFileById(ss.getId())); } catch (e) {}
  }
  return sh;
}

function fmtDate_(d) {
  return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyyMMdd_HHmm');
}

/** 記録シートのURLを調べるとき用（エディタから実行） */
function showSheetUrl() {
  Logger.log(sheet_().getParent().getUrl());
}
