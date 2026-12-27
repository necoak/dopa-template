#!/usr/bin/env node
// GitHub のリポジトリを保護する（持ち主：PO。使い方は docs/template.md「新しいゲームを始める」の 1）。
//
//   node tools/protect-repo.mjs [--repo necoak/dopa-ekiden] [--dry]
//
// 動かすのはユーザー。自分のパソコンで、GitHub CLI（gh）にリポジトリの管理者でログインして動かす。
// エージェントは動かさない（CLAUDE.md「外部通信の禁止」）。GitHub の「Use this template」で作っても
// 保護の設定は引き継がれないので、リポジトリを作ったあとに1回動かす。何度動かしてもよい（済んでいるものは変えない）。
// --repo を付けなければ、このフォルダの git の origin のリポジトリ（gh repo view）を保護する。
//
// することは3つ。
//   1. ルールセット「main protect」を作る：デフォルトブランチ（main）の削除・強制 push・プルリクエストなしの push を止める。
//      承認は0人でよい（自分でマージできる）。マージの方法は merge・squash・rebase のどれでも。
//      同じ名前のルールセットがもうあるか、別の名前のルールセットで main がもう守られていれば作らない（中身は 3 で確かめる）
//   2. Secret scanning と push protection を有効にする（トークンなどがコミットされたら知らせ、その push を止める）
//   3. 確かめる：main にかかっている規則と、2 の状態を GitHub から読み直して表に出す。足りなければ 1 で終わる
//
// 止まるとき（何も変えずに 1 で終わる）：gh がない・ログインしていない、管理者でない、
// 非公開のリポジトリ（無料のプランではルールセットが使えない）、デフォルトブランチが main でない
// （このままだと作業ブランチを守ってしまう。先に main を作ってデフォルトにする）。
// --dry：読むだけ。何をするはずかと今の状態を出して、何も変えない。

import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BRANCH = 'main';
const RULESET_NAME = 'main protect';
// ドパシリーズのどのリポジトリも同じ中身（2026-12-27 にそろえた）
const RULESET = {
  name: RULESET_NAME,
  target: 'branch',
  enforcement: 'active',
  bypass_actors: [],
  conditions: { ref_name: { include: ['~DEFAULT_BRANCH'], exclude: [] } },
  rules: [
    { type: 'deletion' },
    { type: 'non_fast_forward' },
    {
      type: 'pull_request',
      parameters: {
        allowed_merge_methods: ['merge', 'squash', 'rebase'],
        dismiss_stale_reviews_on_push: false,
        require_code_owner_review: false,
        require_extra_approval_for_unattributed_changes: true,
        require_last_push_approval: false,
        required_approving_review_count: 0,
        required_review_thread_resolution: false,
        required_reviewers: [],
      },
    },
  ],
};
// main にかかっていてほしい規則（GitHub の名前 → 表に出す言葉）
const NEED_RULES = {
  deletion: `${BRANCH} の削除を止める`,
  non_fast_forward: '強制 push を止める',
  pull_request: 'プルリクエストなしの push を止める',
};
const SECURITY = {
  secret_scanning: 'Secret scanning',
  secret_scanning_push_protection: 'push protection',
};

function usage(code) {
  console.log('使い方: node tools/protect-repo.mjs [--repo 持ち主/名前] [--dry]');
  process.exit(code);
}

function fail(lines) {
  for (const l of [].concat(lines)) console.error(l);
  process.exit(1);
}

function parseArgs(argv) {
  const out = { dry: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--repo') {
      out.repo = argv[++i];
      if (out.repo === undefined || out.repo.startsWith('--')) {
        console.error('--repo には値が要ります（例：necoak/dopa-ekiden）');
        usage(2);
      }
    } else if (a === '--dry') out.dry = true;
    else if (a === '--help' || a === '-h') usage(0);
    else {
      console.error(`知らない引数: ${a}`);
      usage(2);
    }
  }
  return out;
}

// gh を動かす。失敗したら止まる（allowFail のときは null を返す）
function gh(args, { input, allowFail = false } = {}) {
  const r = spawnSync('gh', args, { cwd: ROOT, encoding: 'utf8', input, windowsHide: true });
  if (r.error) {
    if (r.error.code === 'ENOENT') fail('GitHub CLI（gh）が見つかりません。入れてから gh auth login でログインしてください');
    fail(`gh を動かせません：${r.error.message}`);
  }
  if (r.status !== 0) {
    if (allowFail) return null;
    fail(`gh ${args.join(' ')} が失敗しました：${(r.stderr || r.stdout || '').trim()}`);
  }
  return r.stdout;
}

function api(path, { method, body } = {}) {
  const args = ['api'];
  if (method) args.push('-X', method);
  if (body) args.push('--input', '-');
  args.push(path);
  const out = gh(args, { input: body ? JSON.stringify(body) : undefined });
  return out.trim() ? JSON.parse(out) : null;
}

const opts = parseArgs(process.argv.slice(2));

if (gh(['auth', 'status'], { allowFail: true }) === null) {
  fail('gh にログインしていません。gh auth login でログインしてから動かしてください');
}

let repo = opts.repo;
if (!repo) {
  const out = gh(['repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner'], { allowFail: true });
  if (!out || !out.trim()) fail('どのリポジトリかが分かりません（git の origin がない）。--repo 持ち主/名前 を付けてください');
  repo = out.trim();
}
if (!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(repo)) fail(`--repo は「持ち主/名前」の形にしてください: ${repo}`);

// ---- 止まるときを、何かを変える前に確かめる ----
const info = api(`repos/${repo}`);
const problems = [];
if (!info.permissions || !info.permissions.admin) problems.push('管理者の権限がありません（保護の設定を変えられるのは管理者だけ）');
if (info.private) problems.push('非公開のリポジトリです。この道具は公開のリポジトリだけを保護します（無料のプランでは、非公開のリポジトリにルールセットが使えない）');
if (info.default_branch !== BRANCH) {
  problems.push(`デフォルトブランチが ${info.default_branch} です。先に ${BRANCH} を作ってデフォルトにしてください（このままだと作業ブランチを守ってしまう）`);
}
if (problems.length) fail([`${repo} は保護できないので、何も変えずに止めます：`, ...problems.map((p) => `  ${p}`)]);

const will = (done, plan) => (opts.dry ? plan : done);
console.log(`${opts.dry ? '（--dry：何も変えていない）' : ''}${repo} を保護する（デフォルトブランチ ${BRANCH}、公開）`);

// ---- 1. ルールセット ----
// 同じ名前のものがあるか、別の名前のルールセットで main がもう守られていれば、作らない（二重にしない）
const rulesOnMain = () => new Set((api(`repos/${repo}/rules/branches/${BRANCH}`) || []).map((r) => r.type));
const existing = (api(`repos/${repo}/rulesets`) || []).find((r) => r.name === RULESET_NAME);
if (existing) {
  console.log(`ルールセット「${RULESET_NAME}」：もうある（id ${existing.id}）ので作らない`);
} else if (Object.keys(NEED_RULES).every((t) => rulesOnMain().has(t))) {
  console.log(`ルールセット「${RULESET_NAME}」：${BRANCH} は別のルールセットでもう守られているので作らない`);
} else {
  if (!opts.dry) api(`repos/${repo}/rulesets`, { method: 'POST', body: RULESET });
  console.log(`ルールセット「${RULESET_NAME}」：${will('作った', '作るはず')}`);
}

// ---- 2. Secret scanning と push protection ----
const sa = info.security_and_analysis || {};
const off = Object.keys(SECURITY).filter((k) => !sa[k] || sa[k].status !== 'enabled');
if (off.length === 0) {
  console.log('Secret scanning と push protection：もう有効なので変えない');
} else {
  if (!opts.dry) {
    const body = { security_and_analysis: Object.fromEntries(off.map((k) => [k, { status: 'enabled' }])) };
    api(`repos/${repo}`, { method: 'PATCH', body });
  }
  console.log(`${off.map((k) => SECURITY[k]).join(' と ')}：${will('有効にした', '有効にするはず')}`);
}

// ---- 3. 確かめる（GitHub から読み直す） ----
const types = rulesOnMain();
const now = api(`repos/${repo}`).security_and_analysis || {};
const rows = [
  ...Object.entries(NEED_RULES).map(([type, label]) => [label, types.has(type)]),
  ...Object.entries(SECURITY).map(([k, label]) => [label, !!now[k] && now[k].status === 'enabled']),
];
console.log('');
console.log(opts.dry ? '今の状態（--dry なので、まだ変えていない）：' : '確かめた結果（GitHub から読み直した）：');
console.log('| 確かめたこと | 結果 |');
console.log('| --- | --- |');
for (const [label, ok] of rows) console.log(`| ${label} | ${ok ? 'OK' : 'なし'} |`);

const missing = rows.filter(([, ok]) => !ok);
if (opts.dry) process.exit(0);
if (missing.length) {
  fail(['', `足りないもの：${missing.map(([label]) => label).join('、')}。GitHub の Settings → Rules と Code security を見てください`]);
}
console.log('');
console.log(`${repo} の保護は済みました。これからは ${BRANCH} に直接 push できないので、作業ブランチからプルリクエストでマージします（S-08）`);
