#!/usr/bin/env node
// テンプレートから新しいゲームを始める（持ち主：PO。使い方は docs/template.md）。
//
//   node tools/init-game.mjs --name ドパ駅伝 --slug dopa-ekiden [--key dopaekiden] [--tagline "ドーパミン駅伝"] [--owner necoak] [--dry]
//
// することは4つ。どれも Node.js の標準機能で、外へは通信しない。
//   1. リポジトリの文字のファイルの中の、テンプレートの名前を新しいゲームの名前に替える
//        ドパ雛形 → --name、dopa-template → --slug、dopatemplate → --key、いちばん小さな育成スロット（タイトルの副題）→ --tagline、
//        necoak/<slug> → --owner/<slug>（--owner を付けたとき）
//      ただし、テンプレートそのものを指す書き方（テンプレート（`necoak/dopa-template`））と、docs/template.md は替えない
//   2. 名前が写っている基準画像（タイトルの画面）を消し、docs/backlog.md の宿題に「作り直す」行を足す
//   3. template.json に、どの版のテンプレートから作ったかを書く
//   4. まだ公開していない状態から始め直す（docs/backlog.md の T-906、S-08）
//        版：src/engine/config.js の version と、企画書の「バージョン：」の行・1節の表を 0.1 に
//        docs/changelog.md：見出しなしで、目印の行「まだ公開していません。…」だけにする
//        docs/backlog.md：テンプレートの記録の節（見出しのすぐ下に「この節はテンプレートの記録です」の行がある節）を消す
//        docs/status.md：テンプレートの状況でなく、作った直後の内容に書き直す
//        docs/qa/log.md・docs/qa/device-check.md：テンプレートの検証の行を消して、表の頭だけにする
//      書き換える場所が1つでも見つからなければ、どのファイルも書かずに止まる（名前を替えるより前に確かめる）
//
// 2回目は動かない（template.json の game.slug が dopa-template でなければ止まる）。
// テンプレート本体のリポジトリ（git の origin が …/dopa-template）でも動かない（テンプレートを壊さないため）。
// 終わったら node tools/gate.mjs --quick を回す（docs/template.md）。git の状態は変えない。

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FROM = { name: 'ドパ雛形', slug: 'dopa-template', key: 'dopatemplate', tagline: 'いちばん小さな育成スロット' };
const TEMPLATE_REPO = 'necoak/dopa-template';
// テンプレートそのものを指す書き方。名前を替えるときに守る
const KEEP = [`テンプレート（\`${TEMPLATE_REPO}\`）`, `"template": "${TEMPLATE_REPO}"`];
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', '.e2e', '.gate']);
const SKIP_FILES = new Set(['docs/template.md', 'tools/init-game.mjs', 'template.json']);
const TEXT_EXT = new Set(['.md', '.js', '.mjs', '.cjs', '.json', '.html', '.css', '.sh', '.txt', '']);
// 名前が写る画面（基準画像を消して作り直す）
const NAMED_SCREENS = ['title'];

function usage(code) {
  console.log('使い方: node tools/init-game.mjs --name ドパ駅伝 --slug dopa-ekiden [--key dopaekiden] [--tagline "ドーパミン駅伝"] [--owner necoak] [--dry]');
  process.exit(code);
}

function parseArgs(argv) {
  const out = { dry: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const take = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) {
        console.error(`${a} には値が要ります`);
        usage(2);
      }
      return v;
    };
    if (a === '--name') out.name = take();
    else if (a === '--slug') out.slug = take();
    else if (a === '--key') out.key = take();
    else if (a === '--tagline') out.tagline = take();
    else if (a === '--owner') out.owner = take();
    else if (a === '--dry') out.dry = true;
    else if (a === '--help' || a === '-h') usage(0);
    else {
      console.error(`知らない引数: ${a}`);
      usage(2);
    }
  }
  if (!out.name || !out.slug) {
    console.error('--name と --slug は要ります');
    usage(2);
  }
  if (!/^dopa-[a-z0-9]+(-[a-z0-9]+)*$/.test(out.slug)) {
    console.error(`--slug は dopa- で始まる英小文字・数字・ハイフンにしてください: ${out.slug}`);
    process.exit(2);
  }
  if (out.slug === FROM.slug) {
    console.error('--slug がテンプレートと同じです');
    process.exit(2);
  }
  out.key = out.key || out.slug.replace(/-/g, '');
  if (!/^[a-z][a-z0-9]*$/.test(out.key)) {
    console.error(`--key は英小文字と数字にしてください（保存のキーに使う）: ${out.key}`);
    process.exit(2);
  }
  // 名前と副題は、JavaScript・JSON・Markdown の表の文字列にそのまま入るので、壊す文字を入れさせない
  const BAD = /[\n\r|`'"\\<>]/;
  if (BAD.test(out.name) || Array.from(out.name).length > 12) {
    console.error('--name は12文字までで、改行・縦棒・引用符・バッククォート・バックスラッシュ・< > を入れないでください');
    process.exit(2);
  }
  out.tagline = out.tagline || `${out.name}の育成スロットゲーム`;
  if (BAD.test(out.tagline) || Array.from(out.tagline).length > 24) {
    console.error('--tagline は24文字までで、改行・縦棒・引用符・バッククォート・バックスラッシュ・< > を入れないでください');
    process.exit(2);
  }
  out.owner = out.owner || 'necoak';
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(out.owner)) {
    console.error(`--owner は GitHub のユーザー名か組織名にしてください: ${out.owner}`);
    process.exit(2);
  }
  return out;
}

const opts = parseArgs(process.argv.slice(2));

// テンプレート本体では動かさない
const origin = spawnSync('git', ['remote', 'get-url', 'origin'], { cwd: ROOT, encoding: 'utf8' });
if (origin.status === 0 && /[/:]dopa-template(\.git)?\s*$/.test(origin.stdout)) {
  console.error(`ここはテンプレート本体のリポジトリです（origin：${origin.stdout.trim()}）。新しいゲームのリポジトリで動かしてください`);
  process.exit(1);
}

const tplPath = join(ROOT, 'template.json');
const tpl = JSON.parse(readFileSync(tplPath, 'utf8'));
if (tpl.game.slug !== FROM.slug) {
  console.error(`もう初期化されています（template.json の game.slug が ${tpl.game.slug}）。2回目は動かしません`);
  process.exit(1);
}

// ---- 4 の前に：始め直す場所が全部あるかを確かめる（どのファイルも書く前に） ----
const START_VERSION = '0.1';
const UNPUBLISHED_MARK = 'まだ公開していません';
const TEMPLATE_SECTION_MARK = 'この節はテンプレートの記録です';
const today = new Date().toISOString().slice(0, 10);

const problems = [];
function readRel(rel) {
  const full = join(ROOT, rel);
  if (!existsSync(full)) {
    problems.push(`${rel} がありません`);
    return null;
  }
  return readFileSync(full, 'utf8');
}
function linesMatching(text, re) {
  return text.split('\n').map((l, i) => ({ l, i })).filter((x) => re.test(x.l));
}
// 表の頭（頭の行と、そのすぐ下の区切りの行）がちょうど1つあるか。あれば頭の行の番号を返す
function tableHead(rel, text, prefix) {
  const hits = linesMatching(text, new RegExp(`^${prefix.replace(/[|]/g, '\\|')}`));
  const lines = text.split('\n');
  if (hits.length !== 1 || !/^\| --- \|/.test(lines[hits[0].i + 1] || '')) {
    problems.push(`${rel} に表の頭「${prefix} …」と区切りの行がちょうど1つありません（${hits.length}個）`);
    return -1;
  }
  return hits[0].i;
}

const RESTART = {
  config: 'src/engine/config.js',
  design: 'docs/game-design.md',
  changelog: 'docs/changelog.md',
  backlog: 'docs/backlog.md',
  status: 'docs/status.md',
  log: 'docs/qa/log.md',
  device: 'docs/qa/device-check.md',
};
const VERSION_LINE = /^(\s*const version = ')([^']*)(';.*)$/;
const DESIGN_LINE = /^バージョン：(\S+)\s*$/;
const DESIGN_ROW = /^(\| バージョン \| )([0-9][0-9.]*)(.*)$/;

const orig = {};
for (const [k, rel] of Object.entries(RESTART)) orig[k] = readRel(rel);
let fromVersion = '?';
if (orig.config !== null) {
  const hits = linesMatching(orig.config, VERSION_LINE);
  if (hits.length !== 1) problems.push(`${RESTART.config} に「const version = '…';」の行がちょうど1つありません（${hits.length}個）`);
  else fromVersion = hits[0].l.match(VERSION_LINE)[2];
}
if (orig.design !== null) {
  const a = linesMatching(orig.design, DESIGN_LINE).length;
  const b = linesMatching(orig.design, DESIGN_ROW).length;
  if (a !== 1) problems.push(`${RESTART.design} に「バージョン：…」の行がちょうど1つありません（${a}個）`);
  if (b !== 1) problems.push(`${RESTART.design} の1節の表に「| バージョン | …」の行がちょうど1つありません（${b}個）`);
}
const templateSections = [];
if (orig.backlog !== null) {
  const blank = '| （まだない） | | | |';
  const n = orig.backlog.split(blank).length - 1;
  if (n !== 1) problems.push(`${RESTART.backlog} に「${blank}」の行がちょうど1つありません（${n}個）`);
  for (const h of ['## M0 準備', '## 宿題']) {
    if (linesMatching(orig.backlog, new RegExp(`^${h}\\s*$`)).length !== 1) problems.push(`${RESTART.backlog} に「${h}」の節がちょうど1つありません`);
  }
  const lines = orig.backlog.split('\n');
  lines.forEach((l, i) => {
    if (!/^## /.test(l)) return;
    let j = i + 1;
    while (j < lines.length && lines[j].trim() === '') j++;
    if ((lines[j] || '').startsWith(TEMPLATE_SECTION_MARK)) templateSections.push(l.slice(3).trim());
  });
}
const logHead = orig.log === null ? -1 : tableHead(RESTART.log, orig.log, '| 日 | タスク | 判定 |');
const deviceHead = orig.device === null ? -1 : tableHead(RESTART.device, orig.device, '| # | 足した日 | タスク |');

if (problems.length) {
  console.error('始め直す場所が見つからないので、どのファイルも書かずに止めます：');
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

// ---- 1. 名前を替える（書くのは最後にまとめて） ----
function walk(dir, out) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    const rel = relative(ROOT, full).split(sep).join('/');
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(name) && rel !== 'docs/qa/shots') walk(full, out);
    } else if (!SKIP_FILES.has(rel) && TEXT_EXT.has(extname(name))) {
      out.push({ full, rel });
    }
  }
  return out;
}

function replaceAll(text) {
  // 守る書き方を目印に置き換えてから、名前を替え、目印を戻す
  let t = text;
  KEEP.forEach((k, i) => {
    t = t.split(k).join(`\u0000KEEP${i}\u0000`);
  });
  t = t.split(FROM.tagline).join(opts.tagline);
  t = t.split(FROM.name).join(opts.name);
  t = t.split(FROM.slug).join(opts.slug);
  t = t.split(FROM.key).join(opts.key);
  if (opts.owner !== 'necoak') t = t.split(`necoak/${opts.slug}`).join(`${opts.owner}/${opts.slug}`);
  KEEP.forEach((k, i) => {
    t = t.split(`\u0000KEEP${i}\u0000`).join(k);
  });
  return t;
}

const writes = new Map(); // rel → 書く中身
const before = new Map(); // rel → 元の中身
const changed = [];
for (const f of walk(ROOT, [])) {
  const text = readFileSync(f.full, 'utf8');
  before.set(f.rel, text);
  const after = replaceAll(text);
  if (after !== text) {
    changed.push(f.rel);
    writes.set(f.rel, after);
  }
}
const current = (rel) => (writes.has(rel) ? writes.get(rel) : before.has(rel) ? before.get(rel) : readFileSync(join(ROOT, rel), 'utf8'));
const mapLines = (text, re, fn) => text.split('\n').map((l) => (re.test(l) ? fn(l) : l)).join('\n');
const setVer = (s) => s.replace(/ver [0-9][0-9.]*[0-9]/g, `ver ${START_VERSION}`);

// ---- 4. まだ公開していない状態から始め直す ----
writes.set(RESTART.config, mapLines(current(RESTART.config), VERSION_LINE, (l) => {
  const m = l.match(VERSION_LINE);
  return `${m[1]}${START_VERSION}${setVer(m[3])}`;
}));
writes.set(RESTART.design, mapLines(mapLines(current(RESTART.design), DESIGN_LINE, () => `バージョン：${START_VERSION}`), DESIGN_ROW, (l) => {
  const m = l.match(DESIGN_ROW);
  return `${m[1]}${START_VERSION}${setVer(m[3])}`;
}));
writes.set(RESTART.changelog, [
  `# ${opts.name} 変更の記録`,
  '',
  '遊ぶ人向けの記録です。新しい順。版の上げ方は `docs/decisions.md` の S-08（正は `src/engine/config.js` の `version`）。',
  '',
  `${UNPUBLISHED_MARK}。最初に main に入れるときに、この行を消して「## ${START_VERSION}（YYYY-MM-DD）」と「最初の版」を書きます。`,
  '',
].join('\n'));
{
  // テンプレートの記録の節を、見出しから次の「## 」の手前まで消す
  const lines = current(RESTART.backlog).split('\n');
  const out = [];
  let skipping = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^## /.test(lines[i])) {
      let j = i + 1;
      while (j < lines.length && lines[j].trim() === '') j++;
      skipping = (lines[j] || '').startsWith(TEMPLATE_SECTION_MARK);
    }
    if (!skipping) out.push(lines[i]);
  }
  writes.set(RESTART.backlog, out.join('\n'));
}
writes.set(RESTART.status, [
  `# ${opts.name} 状況`,
  '',
  `更新日：${today}`,
  '',
  `**だれが・何から書いたか**：\`tools/init-game.mjs\` が、テンプレート（\`${TEMPLATE_REPO}\`）${tpl.version} から新しいゲームを作ったときに書いた。PMO はまだ書いていない（最初のセッションの終わりに PMO が書き直す）。`,
  '',
  `いまのマイルストーン：**M0 準備（未着手）**。テンプレートから作った直後で、まだ公開していない（版は \`${START_VERSION}\`。最初に main に入れるときに公開する。S-08）。`,
  '',
  'このファイルは、次のセッションの PO が最初に読むものです。続けて `CLAUDE.md`、`docs/template.md` の「新しいゲームを始める」、`docs/dev-plan.md` の3節・5節・9節・11節、`docs/backlog.md` の M0 の節を読んでください。',
  '',
  '## 次の一手',
  '',
  '1. （PO）`docs/template.md`「新しいゲームを始める」の 3 の残り（`node tools/gate.mjs --quick` と、`docs/backlog.md` の宿題 H-001 の基準画像）から 7 までを進める',
  '2. PM を起動して、M0 の計画と割り当て表を作らせる',
  '',
].join('\n'));
let logRemoved = 0;
{
  const lines = current(RESTART.log).split('\n');
  logRemoved = lines.slice(logHead + 2).filter((l) => l.trim() !== '').length;
  writes.set(RESTART.log, `${lines.slice(0, logHead + 2).join('\n')}\n`);
}
let deviceRemoved = 0;
{
  const lines = current(RESTART.device).split('\n');
  let end = deviceHead + 2;
  while (end < lines.length && lines[end].trim() !== '') end++;
  deviceRemoved = end - (deviceHead + 2);
  writes.set(RESTART.device, [...lines.slice(0, deviceHead + 2), ...lines.slice(end)].join('\n'));
}

// ---- 2. 名前が写っている基準画像を消す ----
const snapDir = join(ROOT, 'tests', 'e2e', 'screens.e2e.mjs-snapshots');
const removed = existsSync(snapDir)
  ? readdirSync(snapDir).filter((n) => NAMED_SCREENS.some((s) => n.startsWith(`${s}-`)))
  : [];
if (removed.length) {
  const row = `| H-001 | 名前が写る画面（${NAMED_SCREENS.join('・')}）の e2e の基準画像（tools/init-game.mjs が ${removed.length}枚消した）。次の node tools/gate.mjs で e2e が書き足すので、テストエージェントと qa が見て判定してからコミットする | ${today} | 未着手 |`;
  writes.set(RESTART.backlog, current(RESTART.backlog).replace('| （まだない） | | | |', row));
}

// ---- 書く（--dry では書かない） ----
if (!opts.dry) {
  for (const [rel, text] of writes) writeFileSync(join(ROOT, rel), text);
  for (const n of removed) rmSync(join(snapDir, n));
  // ---- 3. template.json ----
  const next = {
    template: TEMPLATE_REPO,
    version: tpl.version,
    game: { name: opts.name, slug: opts.slug, key: opts.key, tagline: opts.tagline },
    createdFrom: { template: TEMPLATE_REPO, version: tpl.version, date: today },
  };
  writeFileSync(tplPath, `${JSON.stringify(next, null, 2)}\n`);
}

const will = (done, plan) => (opts.dry ? plan : done);
console.log(`${opts.dry ? '（--dry：書き換えていない）' : ''}${FROM.name} → ${opts.name}（${opts.owner}/${opts.slug}、保存のキー ${opts.key}、副題「${opts.tagline}」）`);
console.log(`名前を替えたファイル：${changed.length}個`);
for (const r of changed) console.log(`  ${r}`);
console.log(`${will('消した', '消すはずの')}基準画像：${removed.length}枚${removed.length ? `（docs/backlog.md の宿題 H-001 に${will('足した', '足すはず')}）` : ''}`);
console.log(`template.json：${will('書き換えた', '書き換えるはず')}（game と createdFrom）`);
console.log(`版：${fromVersion} → ${START_VERSION}（${RESTART.config}、${RESTART.design} の2か所を${will('書き換えた', '書き換えるはず')}）`);
console.log(`${RESTART.changelog}：${will('書き直した', '書き直すはず')}（見出しなし。「${UNPUBLISHED_MARK}。…」の1行だけ）`);
console.log(`${RESTART.backlog}：テンプレートの記録の節を${templateSections.length}つ${will('消した', '消すはず')}${templateSections.length ? `（${templateSections.join('／')}）` : ''}`);
console.log(`${RESTART.status}：作った直後の内容に${will('書き直した', '書き直すはず')}`);
console.log(`${RESTART.log}：${will('表の頭だけにした', '表の頭だけにするはず')}（${logRemoved}行を${will('消した', '消すはず')}）`);
console.log(`${RESTART.device}：「## 項目」の${will('表の頭だけにした', '表の頭だけにするはず')}（${deviceRemoved}行を${will('消した', '消すはず')}）`);
console.log('次：node tools/gate.mjs --quick（e2e の基準画像のない画面は、テストエージェントが作り直す）。そのあと docs/template.md の続き');
