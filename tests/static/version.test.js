'use strict';
// 版の数字の整合（docs/decisions.md S-08。T-901 の検証で足した。持ち主：qa）。
//
// 正は src/engine/config.js の version。次の4か所が同じであることを見る。
//   1. config の version
//   2. 企画書（docs/game-design.md）の「バージョン：」の行
//   3. 企画書1節の表の「バージョン」の行
//   4. docs/changelog.md の先頭の見出し
// あわせて、changelog の形（「## 版（YYYY-MM-DD）」、新しい順、各版の下が1〜3行）と、版の形（0.2 か 0.2.1）を見る。
//
// 「まだ公開していない形」（T-906。新しいゲームを tools/init-game.mjs で作った直後）も受け入れる。
//   changelog の「## 」の見出しが0個で、目印の行（書き出しが「まだ公開していません」）がちょうど1行、
//   かつ config の版が 0.1 のときだけ。このとき4か所の整合は、changelog を除く3か所（config・企画書の2か所）を見る。
//   目印と見出しが両方ある（最初の公開で消し忘れた）、目印が2行以上、目印も見出しもない、は不合格。
// dist/index.html の meta は tests/build/ が見る（T-902）。

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadConfig } = require('../helpers/engine.js');

const ROOT = path.resolve(__dirname, '..', '..');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');

const VERSION = '(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)(?:\\.[1-9]\\d*)?';
const VERSION_FORM = new RegExp(`^${VERSION}$`);

// まだ公開していない形の目印の行の書き出し（tools/init-game.mjs が書く changelog の行と同じ文字にする）
const UNPUBLISHED_MARK = 'まだ公開していません';
const UNPUBLISHED_VERSION = '0.1';

// 版を数としてくらべる（新しい順の判定用）
const parts = (v) => v.split('.').map(Number).concat([0, 0]).slice(0, 3);
function newer(a, b) {
  const pa = parts(a);
  const pb = parts(b);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] > pb[i];
  return false;
}

// changelog を読んで、問題の一覧を返す（空なら合格）。形の判定そのものも、下で自己点検する
function parseChangelog(text) {
  const problems = [];
  const lines = text.split('\n');
  const heads = [];
  let markers = 0;
  lines.forEach((line, i) => {
    if (/^## /.test(line)) heads.push({ i, line });
    if (line.startsWith(UNPUBLISHED_MARK)) markers++;
  });
  // まだ公開していない形：見出しが0個で、目印の行がちょうど1行
  const unpublished = heads.length === 0 && markers === 1;
  if (markers >= 2) problems.push(`目印の行（「${UNPUBLISHED_MARK}」で始まる行）が ${markers} 行ある（1行だけ）`);
  if (heads.length && markers) problems.push(`見出しがあるのに目印の行（「${UNPUBLISHED_MARK}」で始まる行）が残っている（最初の公開で消す）`);
  if (!heads.length && !markers) problems.push('「## 版（YYYY-MM-DD）」の見出しがない（まだ公開していない形なら、目印の行が要る）');
  const entries = [];
  heads.forEach((h, k) => {
    const m = h.line.match(new RegExp(`^## (${VERSION})（(\\d{4})-(\\d{2})-(\\d{2})）$`));
    if (!m) {
      problems.push(`見出しの形が違う：${h.line}（「## 0.1.1（YYYY-MM-DD）」の形）`);
      return;
    }
    const date = `${m[2]}-${m[3]}-${m[4]}`;
    const d = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) {
      problems.push(`日付が実在しない：${h.line}`);
    }
    const end = k + 1 < heads.length ? heads[k + 1].i : lines.length;
    const body = lines.slice(h.i + 1, end).filter((l) => l.trim() !== '');
    if (body.length < 1 || body.length > 3) {
      problems.push(`${m[1]} の下が ${body.length} 行（1〜3行）`);
    }
    entries.push({ version: m[1], date });
  });
  for (let k = 1; k < entries.length; k++) {
    const a = entries[k - 1];
    const b = entries[k];
    if (!newer(a.version, b.version)) problems.push(`版が新しい順でない：${a.version} の次に ${b.version}`);
    if (a.date < b.date) problems.push(`日付が新しい順でない：${a.date}（${a.version}）の次に ${b.date}（${b.version}）`);
  }
  return { problems, entries, unpublished };
}

// まだ公開していない形のとき、config の版は 0.1 でなければならない（問題の一覧を返す）
function unpublishedProblems(parsed, config) {
  if (parsed.unpublished && config !== UNPUBLISHED_VERSION) {
    return [`まだ公開していない形（目印の行あり・見出しなし）なのに、config の版が ${config}（${UNPUBLISHED_VERSION} でなければならない）`];
  }
  return [];
}

const MARK_LINE = `${UNPUBLISHED_MARK}。最初に main に入れるときに、この行を消して「## 0.1（YYYY-MM-DD）」と「最初の版」を書きます。`;
const UNPUBLISHED = `# ドパ試験 変更の記録\n\n遊ぶ人向けの記録です。新しい順。\n\n${MARK_LINE}\n`;

test('版の整合：changelog の形の判定が、崩れた形を見逃さない（物差しの自己点検）', () => {
  const good = '# t\n\n## 0.1.1（2026-12-19）\n\n- a\n- b\n\n## 0.1（2026-12-09）\n\n- 最初の版\n';
  assert.deepEqual(parseChangelog(good).problems, []);
  const bad = [
    ['古い順', '## 0.1（2026-12-09）\n- a\n\n## 0.1.1（2026-12-19）\n- b\n'],
    ['見出しの形（括弧が半角）', '## 0.1.1(2026-12-19)\n- a\n'],
    ['見出しの形（0.2.0）', '## 0.2.0（2026-12-19）\n- a\n'],
    ['見出しの形（日付なし）', '## 0.1.1\n- a\n'],
    ['行が多い', '## 0.1.1（2026-12-19）\n- a\n- b\n- c\n- d\n'],
    ['行がない', '## 0.1.1（2026-12-19）\n\n## 0.1（2026-12-09）\n- a\n'],
    ['実在しない日付', '## 0.1.1（2026-02-31）\n- a\n'],
    ['見出しなし', '- a\n'],
    ['見出しなし・目印もない', '# t\n\n遊ぶ人向けの記録です。\n'],
    ['目印と見出しが両方ある（消し忘れ）', `# t\n\n${MARK_LINE}\n\n## 0.1（2026-12-19）\n\n- 最初の版\n`],
    ['目印が見出しの下に残っている', `# t\n\n## 0.1（2026-12-19）\n\n- 最初の版\n${MARK_LINE}\n`],
    ['目印が2行', `# t\n\n${MARK_LINE}\n${MARK_LINE}\n`],
    ['目印が空けて2行', `# t\n\n${MARK_LINE}\n\n遊ぶ人向けの記録です。\n\n${MARK_LINE}\n`],
  ];
  for (const [name, text] of bad) {
    assert.notDeepEqual(parseChangelog(text).problems, [], `${name} を見逃した`);
  }
});

test('版の整合：まだ公開していない形は、見出し0個＋目印1行＋config が 0.1 のときだけ受け入れる（物差しの自己点検）', () => {
  const ok = parseChangelog(UNPUBLISHED);
  assert.deepEqual(ok.problems, [], 'まだ公開していない形を落とした');
  assert.equal(ok.unpublished, true);
  assert.deepEqual(unpublishedProblems(ok, '0.1'), []);
  // config が 0.1 でない：0.1.1 でも 0.1.2 でも 0.2 でも落とす
  for (const v of ['0.1.1', '0.1.2', '0.2', '1.0']) {
    assert.notDeepEqual(unpublishedProblems(ok, v), [], `config が ${v} のまだ公開していない形を見逃した`);
  }
  // 公開済みの形（見出しあり・目印なし）は、config の版を問わない（今までの判定のまま）
  const published = parseChangelog('# t\n\n## 0.1.1（2026-12-19）\n\n- a\n');
  assert.deepEqual(published.problems, []);
  assert.equal(published.unpublished, false);
  assert.deepEqual(unpublishedProblems(published, '0.1.1'), []);
  // 目印の行の書き出しだけを見る：行の途中に語があるだけでは目印にならない
  const mid = parseChangelog(`# t\n\n説明：「${UNPUBLISHED_MARK}」の行を消します。\n`);
  assert.notDeepEqual(mid.problems, [], '行の途中の語を目印と数えた（目印も見出しもないので落とすはず）');
  assert.equal(mid.unpublished, false);
});

test('版の整合：config の version は 0.2 か 0.2.1 の形', () => {
  const v = loadConfig().version;
  assert.match(v, VERSION_FORM, `config.version = ${v}`);
});

test('版の整合：config・企画書の「バージョン：」の行・企画書1節の表・changelog の先頭の見出しが同じ（まだ公開していない形は changelog を除く3か所）', () => {
  const config = loadConfig().version;

  const design = read('docs', 'game-design.md');
  const headLine = design.match(/^バージョン：(\S+)\s*$/m);
  assert.ok(headLine, '企画書に「バージョン：」の行がない');

  const tableRow = design.match(/^\| バージョン \| ([0-9][0-9.]*)/m);
  assert.ok(tableRow, '企画書1節の表に「バージョン」の行がない');

  const parsed = parseChangelog(read('docs', 'changelog.md'));
  assert.deepEqual(unpublishedProblems(parsed, config), []);
  const places = { config, 企画書の行: headLine[1], 企画書1節の表: tableRow[1] };
  if (parsed.unpublished) {
    // まだ公開していない形：changelog に版の見出しはない（config が 0.1 であることは上で見た）
    assert.deepEqual(places, { config, 企画書の行: config, 企画書1節の表: config }, '版の数字が3か所でそろっていない（正は config。docs/decisions.md S-08）');
    return;
  }
  assert.ok(parsed.entries.length, 'changelog に版の見出しがない');
  assert.deepEqual(
    { ...places, changelogの先頭: parsed.entries[0].version },
    { config, 企画書の行: config, 企画書1節の表: config, changelogの先頭: config },
    '版の数字が4か所でそろっていない（正は config。docs/decisions.md S-08）',
  );
});

test('版の整合：1節の表の「ver X」が config の版と同じ', () => {
  const config = loadConfig().version;
  const m = read('docs', 'game-design.md').match(/^\| バージョン \|.*?「ver ([0-9][0-9.]*)」/m);
  assert.ok(m, '1節の表の「バージョン」の行に「ver …」がない');
  assert.equal(m[1], config);
});

test('版の整合：docs/changelog.md は「## 版（YYYY-MM-DD）」の形で新しい順、各版の下が1〜3行', () => {
  const { problems } = parseChangelog(read('docs', 'changelog.md'));
  assert.deepEqual(problems, []);
});

test('版の整合：changelog の版はすべて 0.2 か 0.2.1 の形で、同じ版が2回ない', () => {
  const { entries } = parseChangelog(read('docs', 'changelog.md'));
  const seen = new Set();
  for (const e of entries) {
    assert.match(e.version, VERSION_FORM, e.version);
    assert.ok(!seen.has(e.version), `${e.version} が2回ある`);
    seen.add(e.version);
  }
});
