'use strict';
// ビルドが止まる場合の回帰テスト（宿題 H-903。docs/decisions.md S-08、docs/api.md 9節「ビルドが書き入れる版」）。
// 一時ディレクトリ（os.tmpdir() の下）に「仮のリポジトリ」を作り、そこで回す：
//   <仮の ROOT>/tools/build.mjs・tools/minify.mjs（ビルドが読む道具の写し）と <仮の ROOT>/src/（src/ の写し）
// 写した build.mjs の既定の出力先は <仮の ROOT>/dist/ になる。本物の dist/ は読みも書きもしない
// （並んで動くほかのビルドのテストが本物の dist/ を書いても、このテストは影響を受けない。T-905 の差し戻し）。
// 本物の dist/ を上書きしないことは構造で保つ：本物の tools/build.mjs をここから動かさない。
// (f) は「仮の ROOT の dist/（既定の出力先）が、--src/--out や誤ったオプションのあとで変わらない」を見る。
// 版の数字は直書きしない（config の今の版から作る。版を上げてもこのテストは落ちない）。

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { loadConfig } = require('../helpers/engine.js');

const REPO = path.resolve(__dirname, '..', '..');
// ビルドが読むもの：道具の2つ（build.mjs が minify.mjs を import する）と src/
const TOOLS = ['build.mjs', 'minify.mjs'];
const VERSION_META = /<meta\s+name="dopa-version"\s+content="([^"]*)"\s*\/?>/g;

// 作った一時ディレクトリ（最後のテストで、全部消えたことを確かめる）
const made = [];
function mkTmp() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dopa-build-'));
  made.push(tmp);
  return tmp;
}
function rmTmp(tmp) {
  fs.rmSync(tmp, { recursive: true, force: true });
}

// 仮の ROOT を作る（道具と src/ を写す）。読むだけ：本物の tools/ と src/
const ROOT = mkTmp();
fs.mkdirSync(path.join(ROOT, 'tools'));
for (const name of TOOLS) fs.copyFileSync(path.join(REPO, 'tools', name), path.join(ROOT, 'tools', name));
fs.cpSync(path.join(REPO, 'src'), path.join(ROOT, 'src'), { recursive: true });
const SRC = path.join(ROOT, 'src');
const BUILD = path.join(ROOT, 'tools', 'build.mjs');
const DIST = path.join(ROOT, 'dist', 'index.html');
const DIST_TEST = path.join(ROOT, 'dist', 'index.test.html');
// 途中で落ちても仮の ROOT を残さない（ふつうは最後のテストが消す）
test.after(() => rmTmp(ROOT));

// cwd も仮の ROOT にする（相対パスで本物のリポジトリに触れないように）
function run(args) {
  return spawnSync(process.execPath, [BUILD, ...args], { cwd: ROOT, encoding: 'utf8' });
}

// 仮の ROOT の dist の2枚の中身（前後で比べる）
function rootDist() {
  return [DIST, DIST_TEST].map((p) => fs.readFileSync(p));
}

// 仮の ROOT でふつうにビルドしておき、その中身を基準にする
const first = run([]);
const CURRENT = loadConfig().version;
const before = first.status === 0 ? rootDist() : null;

// 今の版の3つめを1つ上げた版（3つめがなければ .1 を足す）。どちらも S-08 の正しい形
const parts = String(CURRENT).split('.');
const NEXT = parts.length === 3 ? `${parts[0]}.${parts[1]}.${Number(parts[2]) + 1}` : `${CURRENT}.1`;

// 仮の ROOT の src/ をさらに一時ディレクトリに写し、fn に渡す。終わったら一時ディレクトリを消す
function withCopy(fn) {
  const tmp = mkTmp();
  try {
    const src = path.join(tmp, 'src');
    fs.cpSync(SRC, src, { recursive: true });
    return fn({ tmp, src, out: path.join(tmp, 'out') });
  } finally {
    rmTmp(tmp);
  }
}

function edit(file, change) {
  fs.writeFileSync(file, change(fs.readFileSync(file, 'utf8')), 'utf8');
}

// 写しの config.js の版の文字列（'今の版'）だけを差し替える。ちょうど1か所でなければテストの前提が崩れている
function setVersion(src, literal) {
  edit(path.join(src, 'engine', 'config.js'), (text) => {
    const quoted = [`'${CURRENT}'`, `"${CURRENT}"`];
    const hits = quoted.map((q) => text.split(q).length - 1);
    const total = hits[0] + hits[1];
    assert.equal(total, 1, `config.js の版の文字列 ${CURRENT} が ${total} か所（1か所のはず）`);
    const q = hits[0] ? quoted[0] : quoted[1];
    return text.split(q).join(literal);
  });
}

// どの場合も、仮の ROOT の dist（既定の出力先）の2枚が変わっていない（f）
function assertDistUnchanged() {
  const now = rootDist();
  assert.ok(now[0].equals(before[0]), '既定の出力先の dist/index.html が変わった');
  assert.ok(now[1].equals(before[1]), '既定の出力先の dist/index.test.html が変わった');
}

// 止まったこと：終了コード1、理由が出る、--out に何もできない
function assertStopped(r, out, reason, label) {
  assert.equal(r.status, 1, `${label}：終了コードが ${r.status}（1 のはず）\n${r.stdout}${r.stderr}`);
  assert.match(r.stderr, reason, `${label}：止まった理由が出ていない\n${r.stderr}`);
  assert.ok(!fs.existsSync(path.join(out, 'index.html')), `${label}：--out に index.html ができた`);
  assert.ok(!fs.existsSync(out), `${label}：--out のディレクトリができた`);
}

test('ふつうのビルドができる（このファイルのテストの前提）', () => {
  assert.equal(first.status, 0, `ふつうのビルドが止まった\n${first.stderr}`);
  assert.equal(typeof CURRENT, 'string', 'config の版が文字列でない');
});

test('(a) 対照：src を写しただけなら、既定のビルド（仮の ROOT の dist）とバイト単位で同じ2枚ができる', () => {
  withCopy(({ src, out }) => {
    const r = run(['--src', src, '--out', out]);
    assert.equal(r.status, 0, `写しのビルドが止まった\n${r.stderr}`);
    assert.ok(fs.readFileSync(path.join(out, 'index.html')).equals(before[0]), 'index.html が既定のビルドの dist/index.html と違う');
    assert.ok(fs.readFileSync(path.join(out, 'index.test.html')).equals(before[1]), 'index.test.html が既定のビルドの dist/index.test.html と違う');
  });
  assertDistUnchanged();
});

test('(b) 写しの config の版を正しい別の版にすると、2枚の版の meta がその版になる（config を --src の下から読む）', () => {
  const next = NEXT;
  assert.notEqual(next, CURRENT);
  withCopy(({ src, out }) => {
    setVersion(src, `'${next}'`);
    const r = run(['--src', src, '--out', out]);
    assert.equal(r.status, 0, `版 ${next} でビルドが止まった\n${r.stderr}`);
    for (const name of ['index.html', 'index.test.html']) {
      const html = fs.readFileSync(path.join(out, name), 'utf8');
      const found = [...html.matchAll(VERSION_META)].map((m) => m[1]);
      assert.deepEqual(found, [next], `${name} の版の meta が ${JSON.stringify(found)}（[${next}] のはず）`);
    }
  });
  assertDistUnchanged();
});

test('(c) 版の形が S-08 に合わない（0.2.0・01.2・0.2.1.1・v0.2・数の 0.2）と止まる', () => {
  const cases = [
    ["'0.2.0'", /0\.2\.0/],
    ["'01.2'", /01\.2/],
    ["'0.2.1.1'", /0\.2\.1\.1/],
    ["'v0.2'", /v0\.2/],
    ['0.2', /文字列ではありません/],
  ];
  for (const [literal, own] of cases) {
    withCopy(({ src, out }) => {
      setVersion(src, literal);
      const r = run(['--src', src, '--out', out]);
      assertStopped(r, out, /S-08|文字列ではありません/, `版 ${literal}`);
      assert.match(r.stderr, own, `版 ${literal}：エラー出力にその版の文字がない\n${r.stderr}`);
    });
  }
  assertDistUnchanged();
});

test('(d) src/index.html の <meta charset> が0個・2個だと止まる', () => {
  const charset = /<meta\s+charset=["']?utf-8["']?\s*\/?>/gi;
  const cases = [
    ['0個', (html) => html.replace(charset, '')],
    ['2個', (html) => html.replace(charset, (m) => `${m}\n${m}`)],
  ];
  for (const [label, change] of cases) {
    withCopy(({ src, out }) => {
      const file = path.join(src, 'index.html');
      const original = fs.readFileSync(file, 'utf8');
      assert.equal([...original.matchAll(charset)].length, 1, 'src/index.html の <meta charset> が1つでない（テストの前提）');
      edit(file, change);
      const r = run(['--src', src, '--out', out]);
      assertStopped(r, out, /ちょうど1つ/, `<meta charset> が${label}`);
    });
  }
  assertDistUnchanged();
});

test('(e) 写しのテンプレートに dopa-version の meta を手で書いた・写しに config がないと止まる', () => {
  withCopy(({ src, out }) => {
    edit(path.join(src, 'index.html'), (html) =>
      html.replace(/<\/head>/i, '<meta name="dopa-version" content="x">\n</head>'),
    );
    assertStopped(run(['--src', src, '--out', out]), out, /dopa-version/, '手で書いた版の meta');
  });
  withCopy(({ src, out }) => {
    fs.rmSync(path.join(src, 'engine', 'config.js'));
    assertStopped(run(['--src', src, '--out', out]), out, /config\.js/, 'config がない');
  });
  assertDistUnchanged();
});

test('--src か --config に --out がない・値がない・知らないオプションのときは止まり、既定の出力先の dist を書かない', () => {
  assert.notEqual(NEXT, CURRENT);
  withCopy(({ src }) => {
    // 正しい別の版の写し。もし止まらずに既定の出力先（仮の ROOT の dist）に書けば、終了コードが0になり、
    // 版の meta が変わるので (f) でも見つかる（形の正しい版にして、版の検査が先に止めてしまわないようにする）
    setVersion(src, `'${NEXT}'`);
    const cases = [
      [['--src', src], /--out/],
      [['--config', path.join(src, 'engine', 'config.js')], /--out/],
      [['--src'], /値がありません/],
      [['--src', src, '--out'], /値がありません/],
      [['--out', '--src', src], /値がありません/],
      [['--bogus'], /知らないオプション/],
    ];
    for (const [args, reason] of cases) {
      const r = run(args);
      assert.equal(r.status, 1, `${args.join(' ')}：終了コードが ${r.status}（1 のはず）`);
      assert.match(r.stderr, reason, `${args.join(' ')}：止まった理由が出ていない\n${r.stderr}`);
      assertDistUnchanged();
    }
  });
});

test('一時ディレクトリを残さない', () => {
  // 仮の ROOT を消し、このファイルで作った一時ディレクトリ（仮の ROOT と withCopy の写し）が全部消えている
  rmTmp(ROOT);
  assert.ok(made.length > 1, '写しの一時ディレクトリを1つも作っていない（前のテストが動いていない）');
  const left = made.filter((p) => fs.existsSync(p));
  assert.deepEqual(left, [], `一時ディレクトリが残っている: ${left.join(', ')}`);
});
