/**
 * OLD ORDER ロープレアプリ
 *
 * ■ 使う前に設定すること（下の CONFIG）
 *   1. DRIVE_FOLDER_ID … 録音を入れる本社管理のドライブフォルダのID
 *      （フォルダを開いたときのURL .../folders/ここ の部分）
 *   2. ALLOWED_EMAILS   … 使わせる社内メンバーのメールアドレス
 *
 * ■ デプロイ設定（重要）
 *   デプロイ → 新しいデプロイ → 種類「ウェブアプリ」
 *     次のユーザーとして実行：ウェブアプリにアクセスしているユーザー
 *     アクセスできるユーザー：Googleアカウントを持つ全員
 *   ※「実行：自分」にするとログイン中のメールが取得できず、閲覧制限がかかりません
 *   ※DRIVE_FOLDER_ID のフォルダを、ALLOWED_EMAILS の全員に「編集者」で共有してください
 */

const CONFIG = {
  DRIVE_FOLDER_ID: '1WHvLMAIS07EFAvW57dJ7Vlyiza1kidjk',   // 設定済み（OLD ORDER ロープレ録音）
  // ★本番は Google Chat「OLD ORDER 店舗総合」のメンバー48名（2026/12/02時点）が入っています。
  // 　メールアドレスは個人情報のためリポジトリには保存していません。
  // 　実体は Mac の /Users/kaito/oldorder-roleplay/src/Code.gs と emails.txt を参照。
  ALLOWED_EMAILS: [
    'yufukaito.omt@gmail.com'
  ],
  SHEET_NAME: 'ロープレ記録',
  APP_TITLE: 'OLD ORDER ロープレ'
};

/* ========== 入口 ========== */

function doGet() {
  const email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!isAllowed_(email)) return denied_(email);

  const t = HtmlService.createTemplateFromFile('Index');
  t.email = email;
  return t.evaluate()
    .setTitle(CONFIG.APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1');
}

function isAllowed_(email) {
  if (!email) return false;
  return CONFIG.ALLOWED_EMAILS.map(function (e) { return String(e).toLowerCase().trim(); })
                              .indexOf(email) !== -1;
}

function denied_(email) {
  const who = email ? email : '（ログイン情報を取得できませんでした）';
  return HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;padding:32px;max-width:520px;margin:0 auto;line-height:1.9">' +
    '<h2 style="margin:0 0 12px">閲覧できません</h2>' +
    '<p>このアプリはOLD ORDER社内のメンバー専用です。</p>' +
    '<p style="font-size:13px;color:#666">ログイン中のアカウント：' + esc_(who) + '</p>' +
    '<p style="font-size:13px;color:#666">社内の方でこの画面が出る場合は、統括に連絡してください。</p>' +
    '</div>'
  ).setTitle(CONFIG.APP_TITLE);
}

function esc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ========== データ受け渡し ========== */

function getAppData() {
  return {
    personas: PERSONAS,
    modifiers: MODIFIERS,
    checklist: CHECKLIST,
    folderReady: !!CONFIG.DRIVE_FOLDER_ID,
    email: (Session.getActiveUser().getEmail() || '').toLowerCase()
  };
}

/* ========== 録音の保存 ========== */

function uploadChunk(sessionId, index, b64) {
  guard_();
  const tmp = tempFolder_();
  const bytes = Utilities.base64Decode(b64);
  tmp.createFile(Utilities.newBlob(bytes, 'application/octet-stream',
      'rp_' + sessionId + '_' + padNum_(index) + '.part'));
  return true;
}

function finalizeRecording(sessionId, totalChunks, meta) {
  guard_();
  if (!CONFIG.DRIVE_FOLDER_ID) throw new Error('DRIVE_FOLDER_ID が設定されていません。統括に連絡してください。');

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

function saveChecklist(p) {
  guard_();
  const sh = sheet_();
  const scores = p.scores || [];
  const total = scores.reduce(function (a, b) { return a + (Number(b) || 0); }, 0);
  const max = CHECKLIST.reduce(function (a, c) { return a + c.items.length; }, 0) * 3;

  sh.appendRow([new Date(), p.date || '', p.staff || '', p.store || '', p.trainer || '',
                p.persona || '', p.modifier || '',
                total, max, (max ? Math.round(total / max * 1000) / 10 : ''),
                p.good || '', p.improve || '', p.next || '',
                p.audioUrl || '', p.audioName || '',
                (Session.getActiveUser().getEmail() || '')]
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
  const head = ['保存日時', '実施日', 'スタッフ名', '実施店舗', 'ロープレ担当者', 'お客様設定', '追加設定',
                '合計', '満点', '達成率(%)', '良かった点', '改善が必要な点', '次回意識すること',
                '録音URL', '録音ファイル名', '入力者'];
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

function guard_() {
  const email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!isAllowed_(email)) throw new Error('権限がありません');
}

function fmtDate_(d) {
  return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyyMMdd_HHmm');
}

/** 記録シートのURLを調べるとき用（スクリプトエディタから実行） */
function showSheetUrl() {
  Logger.log(sheet_().getParent().getUrl());
}
