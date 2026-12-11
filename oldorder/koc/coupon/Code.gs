/**
 * OLD ORDER 投稿クーポン 照合ページ
 *
 * 店舗でクーポンを使うときに、スタッフがコードを入れて
 * 使えるかどうかを確認し、その場で使用済みにするためのもの。
 *
 * ▼ 最初にやること
 *  1. このスクリプトを管理シート（スプレッドシート）に紐づける、または
 *     スクリプトのプロパティに SHEET_ID を入れる
 *  2. setupSheet() を1回実行してシートの見出しを作る
 *  3. デプロイ → 新しいデプロイ → ウェブアプリ
 *       次のユーザーとして実行     : 自分（デプロイする人）
 *       アクセスできるユーザー     : 全員
 *  4. 出てきたURLを各店に配る。合言葉は下の AREAS のとおり
 */

/* ========== 設定 ========== */

const AREAS = {
  'oldordertokyo':  { name: '東京',   stores: ['原宿明治通り', '裏原'] },
  'oldorderosaka':  { name: '大阪',   stores: ['大阪南堀江'] },
  'oldordernagoya': { name: '名古屋', stores: ['名古屋PARCO'] }
};

const SHEET_NAME = 'コード一覧';
const VALID_MONTHS = 3;        // 有効期限（発行から何か月か）
const TZ = 'Asia/Tokyo';

/* 列の並び（1始まり）。シートの列を変えたらここも直すこと */
const COL = {
  code: 1, name: 2, email: 3, insta: 4,
  issued: 5, expiry: 6, usedAt: 7, usedStore: 8, usedBy: 9, note: 10
};
const HEAD = ['コード', '氏名', 'メール', 'Instagram',
              '発行日', '有効期限', '使用日時', '使用店舗', '対応スタッフ', '備考'];

/* ========== 画面 ========== */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('OLD ORDER クーポン照合')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ========== 合言葉 ========== */

function area_(pass) {
  const a = AREAS[String(pass || '').trim().toLowerCase()];
  if (!a) throw new Error('合言葉が違います');
  return a;
}

/** 画面の最初に呼ぶ。合言葉が合っていれば、その拠点の店舗一覧を返す */
function checkPass(pass) {
  const a = area_(pass);
  return { area: a.name, stores: a.stores };
}

/* ========== 照合 ========== */

function sheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('管理シートが見つかりません。SHEET_ID を設定してください');
  const sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) throw new Error('シート「' + SHEET_NAME + '」がありません。setupSheet() を実行してください');
  return sh;
}

/** 入力されたコードの表記ゆれを吸収する（大文字化、記号と空白を除去） */
function norm_(code) {
  return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function fmt_(d) {
  if (!d) return '';
  if (Object.prototype.toString.call(d) !== '[object Date]') return String(d);
  return Utilities.formatDate(d, TZ, 'yyyy/MM/dd');
}

function fmtDT_(d) {
  if (!d) return '';
  if (Object.prototype.toString.call(d) !== '[object Date]') return String(d);
  return Utilities.formatDate(d, TZ, 'yyyy/MM/dd HH:mm');
}

/** 今日の日付（Asia/Tokyo）を yyyy/MM/dd の文字列で返す。
 *  文字列で比べるのは、日付のパースがプロジェクトのタイムゾーンに
 *  引きずられて1日ずれるのを避けるため。ゼロ埋めなので大小比較が効く。 */
function todayStr_() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy/MM/dd');
}

/** 今日の0時（Asia/Tokyo）。発行日として書き込む用 */
function today_() {
  const p = todayStr_().split('/');
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

/** n か月後。月末日は繰り上げずにその月の末日に丸める
 *  （11/30 + 3か月 → 2/28。setMonth だけだと 3/2 になる） */
function addMonths_(d, n) {
  const y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
  const last = new Date(y, m + n + 1, 0).getDate();
  return new Date(y, m + n, Math.min(day, last));
}

/** コードを探す。見つかれば行番号と中身を返す */
function find_(sh, code) {
  const key = norm_(code);
  if (!key) return null;
  const last = sh.getLastRow();
  if (last < 2) return null;
  const vals = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (norm_(vals[i][COL.code - 1]) === key) {
      return { row: i + 2, v: vals[i] };
    }
  }
  return null;
}

function state_(hit) {
  const v = hit.v;
  const usedAt = v[COL.usedAt - 1];
  const expiry = v[COL.expiry - 1];
  if (usedAt) {
    return {
      status: 'used',
      usedAt: fmtDT_(usedAt),
      usedStore: String(v[COL.usedStore - 1] || ''),
      usedBy: String(v[COL.usedBy - 1] || '')
    };
  }
  if (expiry instanceof Date && fmt_(expiry) < todayStr_()) {
    return { status: 'expired', expiry: fmt_(expiry) };
  }
  return { status: 'ok', expiry: fmt_(expiry), name: String(v[COL.name - 1] || '') };
}

/** 使えるかどうかを見るだけ。シートは変えない */
function lookup(pass, code) {
  area_(pass);
  const hit = find_(sheet_(), code);
  if (!hit) return { status: 'notfound' };
  const r = state_(hit);
  r.code = String(hit.v[COL.code - 1]);
  return r;
}

/**
 * 使用済みにする。
 * 2店舗が同時に押しても1件しか通らないよう、ロックを取ってから
 * もう一度状態を見てから書き込む。
 */
function redeem(pass, code, store, staff) {
  const a = area_(pass);
  if (a.stores.indexOf(store) < 0) throw new Error('この合言葉ではその店舗を選べません');
  if (!String(staff || '').trim()) throw new Error('対応したスタッフ名を入れてください');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('混み合っています。もう一度お試しください');
  try {
    const sh = sheet_();
    const hit = find_(sh, code);
    if (!hit) return { status: 'notfound' };

    const r = state_(hit);
    if (r.status !== 'ok') return r;          // すでに使用済み、または期限切れ

    const now = new Date();
    sh.getRange(hit.row, COL.usedAt).setValue(now);
    sh.getRange(hit.row, COL.usedStore).setValue(store);
    sh.getRange(hit.row, COL.usedBy).setValue(String(staff).trim());
    SpreadsheetApp.flush();

    return {
      status: 'done',
      code: String(hit.v[COL.code - 1]),
      usedAt: fmtDT_(now),
      usedStore: store
    };
  } finally {
    lock.releaseLock();
  }
}

/* ========== 統括用（スクリプトエディタから実行する） ========== */

/** 管理シートの見出しを作る。最初に1回だけ実行する */
function setupSheet() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
  }
  Logger.log('シートURL : ' + ss.getUrl());
}

/** まぎらわしい文字（I O 0 1）を抜いた文字セット */
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function newCode_(exists) {
  for (let t = 0; t < 200; t++) {
    let s = '';
    for (let i = 0; i < 4; i++) s += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    const code = 'OO-KOC-' + s;
    if (!exists[norm_(code)]) { exists[norm_(code)] = true; return code; }
  }
  throw new Error('コードを作れませんでした');
}

/**
 * コードをn件発行してシートに追加する。
 * 氏名・メール・Instagram は、お客様にお送りするときに手で埋める。
 */
function issueCodes(n) {
  const count = Number(n) || 1;
  const sh = sheet_();
  const last = sh.getLastRow();
  const exists = {};
  if (last > 1) {
    sh.getRange(2, COL.code, last - 1, 1).getValues()
      .forEach(function (r) { exists[norm_(r[0])] = true; });
  }
  const issued = today_();
  const expiry = addMonths_(issued, VALID_MONTHS);

  const rows = [];
  for (let i = 0; i < count; i++) {
    const row = new Array(HEAD.length).fill('');
    row[COL.code - 1] = newCode_(exists);
    row[COL.issued - 1] = issued;
    row[COL.expiry - 1] = expiry;
    rows.push(row);
  }
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);
  Logger.log('発行 ' + rows.length + '件（有効期限 ' + fmt_(expiry) + '）');
  Logger.log(rows.map(function (r) { return r[COL.code - 1]; }).join('\n'));
}

/** 週次の突合に使う。発行数・使用数・店舗別の内訳をログに出す */
function weeklySummary() {
  const sh = sheet_();
  const last = sh.getLastRow();
  if (last < 2) { Logger.log('データがありません'); return; }
  const vals = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
  let issued = 0, used = 0;
  const byStore = {};
  vals.forEach(function (v) {
    if (!v[COL.code - 1]) return;
    issued++;
    if (v[COL.usedAt - 1]) {
      used++;
      const s = String(v[COL.usedStore - 1] || '(店舗なし)');
      byStore[s] = (byStore[s] || 0) + 1;
    }
  });
  Logger.log('発行 ' + issued + '件 ／ 使用済み ' + used + '件 ／ 未使用 ' + (issued - used) + '件');
  Object.keys(byStore).forEach(function (s) { Logger.log('  ' + s + ' : ' + byStore[s] + '件'); });
  Logger.log('※スマレジの30%小計割引の件数と、使用済みの件数が一致するか突合すること');
}
