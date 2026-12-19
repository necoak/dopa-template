# ドパ雛形 バックログ

持ち主：PM。タスクの状態の列（未着手・作業中・QA待ち・完了・差し戻し）と宿題の行は PO も書いてよい（`CLAUDE.md`）。割り当て表の形式は `.claude/agents/pm.md`。

テンプレートから作ったリポジトリは、M0 から始めます。下の M0 は、どのゲームでも要る準備のひな形です。PM が企画書に合わせて直し、割り当て表を書きます。

## M0 準備

| # | タスク | 担当 | 状態 | 完了条件 |
| --- | --- | --- | --- | --- |
| T-001 | 企画書の確定（節の名前はテンプレートのまま。不変条件の表を書く） | PO | 未着手 | `docs/game-design.md` の「バランス設計」の節に I1〜 の表がある。「権利」の節に題材ごとの決まりがある |
| T-002 | `docs/api.md` の3節〜8節を、このゲームの局面・操作・イベント・view・保存に書き直す | pm | 未着手 | 企画書の画面一覧の全画面に phase がある。操作とイベントの名前が決まっている |
| T-003 | 禁止語（`tools/check-words.mjs`）に、題材のグループと見本を足す | qa | 未着手 | `node --test tests/static/check.test.js` が合格。banned の見本が題材ごとに5語以上 |
| T-004 | `config.js` の骨組みと、見本のゲームの片付けの計画（どのファイルを M1・M2 で置き換えるか） | dev-engine | 未着手 | `node tools/gate.mjs --quick --shot` が合格。計画は報告に書く |
| T-005 | M0 の検証 | qa | 未着手 | `node tools/gate.mjs` が全部合格。`npm run e2e -- --check` の結果を記録 |

## G-09・G-10 シリーズ共通の依頼（版の上げ方・ランディングページへのリンク）

この節はテンプレートの記録です（新しいゲームでは `tools/init-game.mjs` が消します。T-906）。

ハブ（`necoak/dopa-games`）の G-09・G-10 を入れて、**0.1.1** で main に入れる（公開）。決定は `docs/decisions.md` の S-08（版の上げ方と公開）・S-09（シリーズの案内）。マイルストーンの外の依頼なので、タスクの番号は T-9xx にする。計画：2026-12-19（pm）。

| # | タスク | 担当 | 状態 | 完了条件 |
| --- | --- | --- | --- | --- |
| T-901 | 版を 0.1.1 にする（config が正。そのあと文書を合わせる） | dev-engine（config）→ PO（文書） | 完了 | 下の「T-901 の完了条件」 |
| T-902 | `dist` の `<head>` に版の meta を書き入れる | dev-ui | 完了 | 下の「T-902 の完了条件」 |
| T-903 | タイトルのシリーズの案内（出し分け・見本2つ・自己テスト） | dev-ui | 完了 | 下の「T-903 の完了条件」 |
| T-904 | テンプレートの記録と、main への取り込み（公開） | PO | 完了 | 下の「T-904 の完了条件」 |

### 版の数字をそろえる順番

正は `src/engine/config.js` の `version`（S-08）。数字を書く場所は5つあり、次の順で合わせる。

1. `src/engine/config.js` の `version`（T-901、dev-engine）
2. `docs/game-design.md` の「バージョン：」の行と、1節の表の「バージョン」の行（T-901、PO。1 の値を写す）
3. `docs/changelog.md` の先頭の見出し（T-901、PO。1 の値を写す）
4. `dist/index.html` の `<meta name="dopa-version">`（T-902 から、ビルドが config から自動で書く。手で書かない）
5. タイトル画面の「ver 0.1.1」（もとから config を読んで出している）

1〜3 がそろっていることは、T-901 の検証で qa が `tests/static/` に足すテストで、4 は T-902 のビルドのテストで、毎回のゲートが見張る。次に版を上げるときも、1 → 2・3 の順に同じタスクの中で直し、main に入れる取り込みの1回だけで上げる（S-08）。

### T-901 の完了条件

1. `src/engine/config.js` の `version` が `'0.1.1'`。そばのコメントに、版の上げ方の場所（`docs/decisions.md` S-08）を書く。ほかの値と、乱数の引く順は変えない
2. `tests/engine/config.test.js` に「版の形は `0.2` か `0.2.1`」のテストがある（例：`/^(0|[1-9]\d*)\.(0|[1-9]\d*)(\.[1-9]\d*)?$/`。`0.2.0`・`01.2`・`0.2.1.1`・`v0.2` は不合格になる）
3. （PO）`docs/game-design.md`：「バージョン：」の行と1節の表の「バージョン」の行が 0.1.1。表の行の「上げるかどうかはPOが決める」を、S-08 の上げ方（形、上げる時、正は config、1.0 はユーザー）に合わせる。更新日を直す。9節の画面一覧の `title` の行に、シリーズの案内（S-09）と見本 `series-link`・`moved` を書く（T-903 の検証の正にする）
4. （PO）`docs/changelog.md` を新しく作る。新しい順。先頭は `## 0.1.1（YYYY-MM-DD）`（日付は main に入れる日。T-904 で違っていたら直す）で、その下に遊ぶ人に分かる言葉で1〜3行（例：「タイトル画面に、ドパシリーズのほかのゲームへの案内を足しました（公開しているページで遊んだときだけ出ます）」）。その下に `## 0.1（2026-12-09）` と「最初の版」
5. （PO）`CLAUDE.md` の「ディレクトリの持ち主」の PO の行と、`docs/dev-plan.md` 2節の体制の表の PO の「書けるもの」に、`docs/changelog.md` を足す（足さないと `tests/static/guards.test.js` の「どのファイルにも、持ち主がちょうど1人いる」と「CLAUDE.md の表と計画書の表が同じ」が落ちる）。`docs/template.md` の「テンプレートに入っているもの」の文書の行にも足す
6. 版の数字が、config の `version`、企画書の「バージョン：」の行、企画書1節の表、changelog の先頭の見出しの4か所でそろっている。qa が `tests/static/` に整合のテストを足して確かめる（4か所が同じ、changelog の見出しが `## 版（YYYY-MM-DD）` の形で新しい順、各版の下が1〜3行）。足したテストはこのタスクのコミットに入れる
7. タイトルの「ver 0.1」が「ver 0.1.1」になる。ほかの画面の見た目は変わらない（e2e：`title` の基準画像4枚だけが更新され、ほかの27枚は1画素も変わらない）
8. `node tools/gate.mjs --quick` が全部合格（規則と数値に触らないのでバランスは省いてよい）

### T-902 の完了条件

1. `node tools/build.mjs` が、`dist/index.html` と `dist/index.test.html` の両方の `<head>` の中に `<meta name="dopa-version" content="0.1.1">` をちょうど1つ書き入れる
2. content は、ビルドが `src/engine/config.js` を実行して読んだ `Dopa.config.version`（`node:vm`。config の文字を正規表現で拾わない）。`tools/build.mjs` に版の数字を書かない
3. 版が読めないとき、または形が S-08 に合わないときは、ビルドが理由を出して止まる（終了コード1）
4. `src/index.html` は変えない（このタスクは画面に触らない。見た目を変える画面：なし）。差し込む場所（例：`<meta charset="utf-8">` のすぐあと）がちょうど1つ見つからなければ、ビルドを止める。`<meta charset>` は `<head>` の最初のまま
5. `tests/build/build.test.js` に：(a) 2枚とも meta がちょうど1つで、`<head>` と `</head>` のあいだにある、(b) content が config の版（`tests/helpers/engine.js` の `loadConfig()` で読む）と同じ。既存の「同じソースからは毎回同じ1枚」「外部URLがない」と `tests/build/two-files.test.js`（2枚の違いは自己テストの塊だけ）は合格のまま
6. `node tools/gate.mjs --quick` が全部合格。基準画像は1枚も変わらない

### T-903 の完了条件

画面：`title`。足す見本：`series-link`、`moved`（英小文字。`docs/api.md` 9節「タイトルのシリーズの案内」）。

1. 文言と見分けの文字（`.pages.dev`、`.github.io`、`../`、リンクの文言、案内の文言）は、UI の1か所（1つのオブジェクト。例：`src/ui/app.js` の先頭の `SERIES`）にだけ書く。描くコードも自己テストも、そこから読む（自己テストの「href がちょうど `../`」だけは、依頼の値をじかに比べる）
2. 見分けは純粋な関数 `Dopa.ui.seriesLinkKind(hostname)`：`dopa-games.pages.dev`・`x.pages.dev` → `'link'`、`necoak.github.io` → `'moved'`、`''`・`localhost`・`127.0.0.1`・`pages.dev`・`xpages.dev`・`pages.dev.example.com`・`github.io.example.com` → `null`
3. 見本なしの `title` は `location.hostname` で決める。見本 `title:series-link` は `'link'`、`title:moved` は `'moved'` に上書きする（ホスト名を見ない）
4. `'link'`：`<a href="../" data-series="link">ドパシリーズのほかのゲーム</a>` がちょうど1つ。`href` はちょうど `../`。`target` を付けない（同じタブで開く）
5. `'moved'`：`data-series="moved"` の要素に「新しい場所で遊べます：dopa-games.pages.dev（ここで遊んだ名鑑は引き継がれません）」をそのまま出す。その要素は `<a>` でなく、中にも祖先にも `<a>` がなく、`href`・クリックの処理を持たない。幅320〜390では1行に入らないので折り返してよい（はみ出し・横スクロールはなし。文言は変えない）
6. `null`：案内の要素を作らない（空の箱も置かない）。**ふつうのタイトルの見た目は変わらない**（`title` の基準画像4枚は、T-901 で更新したものから1画素も変わらない）
7. 置き場所と目立ち方：タイトルの下のほう、ボタンの並び（`.actions`）のすぐ上に置く。**主ボタン（`data-primary` の「通常ではじめる」）より下に置かない**（企画書 V1。片手で最下段を連打してゲームの外へ出ないように）。文字は小さく（`--fs-label` 以下、`--fs-min` 以上）、色は弱め（`--ink-weak` など）。ボタンの形・強調色・太字にしない（「はじめる」より目立たせない）。リンクのタップ領域は 44px 以上（共通の自己テスト「タップ領域が最小値以上」が `a[href]` も見る）で、文字は1行
8. 見本 `series-link`・`moved` を `listPresets()` に登録する（screen は `title`）。開くたびに同じ見た目
9. 自己テスト（`src/ui/selftest-screens.js`、`{ screen: 'title' }`）に次がある
   - 見分けの関数が 2. の例のとおり
   - 見本 `series-link`：`[data-series="link"]` がちょうど1つで、`<a>` で、`getAttribute('href') === '../'`、文言が 1. の文言と同じ。`[data-series="moved"]` がない
   - 見本 `moved`：`[data-series="moved"]` がちょうど1つで、文言が 1. の文言と同じ。それ自身・中・祖先に `<a>` がなく、中に `[href]` がない。`[data-series="link"]` がない
   - 見本なし（見分けが `null` の場所。ファイル・手元のサーバー・e2e）：`[data-series]` が0個で、画面に `a[href]` が0個
   - 案内があるとき：案内の下端が主ボタンの上端より上で、案内の文字の大きさが主ボタンの文字より小さい
   - 既存の「タイトル：主ボタンがいちばん下にある」は合格のまま
10. 全画面に共通の11項目が、`title`・`title:series-link`・`title:moved` の3つとも、幅320・360・390 と WebKit で合格（e2e）
11. `node tools/check.mjs` が合格（外部URLなし。`dopa-games.pages.dev` の前に `//` を付けない。コードのコメントにも `//dopa-…` のように続けて書かない。`tools/check.mjs` の「`//` で始まるホスト名」に当たる）。リンクは画面のコードで作る（`src/index.html` に `<a href="../">` をじかに書くと、「別ファイルを参照しない」に当たる）
12. `node tools/gate.mjs --quick` が全部合格

### T-904 の完了条件

1. （PO）`template.json` の `version` が `1.1.0`。`docs/template.md` の「変更の記録」に 1.1.0 の行（日付、G-09・G-10 の中身、元：ハブ `necoak/dopa-games` の G-09・G-10）。「新しいゲームを始める」に、作ったゲームでは版と `docs/changelog.md` を 0.1 から始め直すこと（下の宿題 H-901 が済むまでは手で）と、シリーズの案内の文言（「名鑑」の語など）の差し替え場所を書く
2. （PO）`docs/changelog.md` の先頭の日付が、main に入れる日と同じ
3. qa の最終確認：`node tools/gate.mjs`（`--quick` なし。ビルド・テスト・静的チェック・e2e・バランスの全部）が全部合格で、「回していないもの」「注意」の行がない（あれば理由が分かっている）。`docs/qa/log.md` に合格の行
4. （PO）作業ブランチでコミットして push したあと、main を作業ブランチに早送りで合わせて push する（S-08）。`git log origin/main -1` が作業ブランチの先頭と同じ
5. （PO）ユーザーに「ドパ雛形 を 0.1.1 で公開した」と報告する（ハブの一覧の版を直すため）

### 割り当て表

全部の回に共通：リポジトリは dopa-template（最初に `git rev-parse --show-toplevel` で確かめる）。作業ブランチは `claude/kind-gates-5klqdw`。読むもの：`CLAUDE.md`、`docs/decisions.md` の S-08・S-09、この節（タスクの完了条件と「版の数字をそろえる順番」）、`docs/api.md` 9節。版の数字は `src/engine/config.js` が正で、文書は config から写す。成果物と `src/` に `http://`・`https://`・`//ホスト名` を入れない。このセッションでは `npm run e2e -- --check` が OK（2026-12-19、pm が確かめた）。e2e が回せないセッションになったら：e2e を飛ばし、qa が `node tools/shot.mjs` と `node tools/shot.mjs --sizes 320x568` の画像で同じことを見る。基準画像は宿題として、この節の「この依頼から出た宿題」に行を足す。

| 回 | タスク | 担当 | 並行 | 依存 | 見た目を変える画面 | 指示の要点 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | T-901（config） | dev-engine | — | — | 変える：`title`（「ver 0.1」→「ver 0.1.1」。エンジンの値で変わる） | 完了条件 1・2 だけ。触るのは `src/engine/config.js` と `tests/engine/config.test.js`。終わる前に `node tools/gate.mjs --quick --shot` |
| 2 | T-901（文書） | PO | — | 回1 | なし | 完了条件 3〜5。版の数字は回1の config から写す。文書だけを書き、ビルドもゲートも回さない（回1と並べない：dev-engine のゲートが、書きかけの `CLAUDE.md` の持ち場の表を読むため） |
| 3 | T-901 の検証 | e2e → qa | — | 回2 | 変える：`title`（4枚） | e2e：`title` の4枚だけを `npm run e2e:update -- --grep title` で更新し、ほかの27枚が変わらないこと、2回続けて全部合格を確かめる。一覧の増減はなし。qa：完了条件 1〜8。完了条件 6 の整合テストを `tests/static/` に足す。わざと1か所の版をずらして、そのテストが落ちることを見て、戻す |
| 4 | T-901 のコミット | PO（または pm） | — | 回3 が合格 | — | `T-901: 版を 0.1.1 にする`。入れるもの：`src/engine/config.js`、`tests/engine/config.test.js`、`docs/game-design.md`、`docs/changelog.md`、`CLAUDE.md`、`docs/dev-plan.md`、`docs/template.md`、qa が足した `tests/static/` のテスト、`docs/qa/`、`dist/index.html`、`tests/e2e/` の title の4枚、`docs/backlog.md`・`docs/decisions.md`（この計画と S-08・S-09）。`docs/api.md` はまだ入れない（回10）。push |
| 5 | T-902 | dev-ui | — | 回4 | なし | 完了条件 1〜6。触るのは `tools/build.mjs` と `tests/build/build.test.js` だけ（`src/index.html` は変えない）。読むもの：`docs/api.md` 9節「ビルドが書き入れる版」、`tests/helpers/engine.js`。終わる前に `node tools/gate.mjs --quick --shot` |
| 6 | T-902 の検証 | qa | — | 回5 | — | 完了条件 1〜6。`dist/index.html` の `<head>` を目で読む。config の版を一時的に `0.2.0` にしてビルドが止まること、`0.1.2` にして meta が追いつくことを見て、戻す（`git status --short` で確かめる）。e2e は回るが、基準画像は1枚も変わらないはず |
| 7 | T-902 のコミット | PO（または pm） | — | 回6 が合格 | — | `T-902: dist の head に版の meta を書き入れる`。入れるもの：`tools/build.mjs`、`tests/build/build.test.js`、`dist/index.html`、`docs/qa/`。push |
| 8 | T-903 | dev-ui | — | 回7 | 足す：`title:series-link`、`title:moved`。変える：なし（見本なしの `title` は変えない） | 完了条件 1〜12。触るのは `src/ui/app.js`（か、文言の1か所を別のファイルにするなら `src/ui/series.js` と `src/ui/order.json`）、`src/ui/selftest-screens.js`、`src/styles/screens.css`。読むもの：`docs/api.md` 9節「タイトルのシリーズの案内」、`docs/game-design.md` 9節（V1・U6・画面一覧）、`src/ui/selftest.js` の共通の項目（タップ領域・文字の大きさ）。`node tools/shot.mjs title` と `--sizes 320x568` で3つの見方を見る。終わる前に `node tools/gate.mjs --quick --shot` |
| 9 | T-903 の検証 | e2e → qa | — | 回8 | 足す：`title:series-link`、`title:moved`（各4枚、計8枚） | e2e：`targets` が落ちるので `npm run e2e:targets` で一覧に2つ足す（増えるのは `title`/`series-link` と `title`/`moved` だけ）。新しい8枚を1枚ずつ見る。見本なしの `title` の4枚とほかの画面の27枚（計31枚）は変わらないこと、2回続けて全部合格を確かめる。【動き】の条件はなし。qa：完了条件 1〜12。`moved` の文に `<a>` がないこと、`series-link` の `href` がちょうど `../` であることを自己テストの結果と DOM で見る。自己テストの検出力（href を `./` に、案内を主ボタンの下に、`moved` を `<a>` にすると落ちる）を、壊して確かめて戻す。基準画像8枚を目で見る |
| 10 | T-903 のコミット | PO（または pm） | — | 回9 が合格 | — | `T-903: タイトルにシリーズの案内を出し分ける`。入れるもの：`src/ui/`・`src/styles/` の変更、`dist/index.html`、`tests/e2e/targets.json` と新しい基準画像8枚、`docs/qa/`、`docs/api.md`（9節の2つの追記）。push |
| 11 | T-904（記録） | PO | — | 回10 | なし | 完了条件 1・2。`template.json` と `docs/template.md`（と日付がずれていれば `docs/changelog.md`）。この節の宿題 H-901（版と changelog の引き継ぎ）はテンプレートの次の版に回す（PO、2026-12-19）。1.1.0 では template.md に手での手順を書く。H-902 は S-番号に移して済み |
| 12 | T-904 の検証（最終） | qa | — | 回11 | — | 完了条件 3。`node tools/gate.mjs`（`--quick` なし）。G-09・G-10 の依頼の完了条件 1〜3（版と文書、meta、出し分け・見本・自己テスト）を通しで見直す |
| 13 | T-904 のコミットと公開 | PO | — | 回12 が合格 | — | `T-904: テンプレート 1.1.0 の記録（G-09・G-10）`。push のあと、main を作業ブランチに早送りで合わせて push（S-08）。この節の状態を「完了」に。ユーザーに「ドパ雛形 を 0.1.1 で公開した」と報告 |

### この依頼から出た宿題

下の「宿題」の表の「（まだない）」の行は、`tools/init-game.mjs` が H-001 の行に置き換える目印なので、この依頼の宿題はここに書く。

| # | 中身 | 足した日 | 状態 |
| --- | --- | --- | --- |
| H-901 | `tools/init-game.mjs` で新しいゲームを作ると、テンプレートの版（config の `0.1.1`、企画書のバージョン）と `docs/changelog.md` の 0.1.1 の履歴（名前だけ新しいゲームに置き換わる）を引き継いでしまう。init で、config の `version` と企画書のバージョンを `0.1` に戻し、`docs/changelog.md` を見出しだけ（「まだ公開していない」）にするのがよい。直すのは PO（`tools/init-game.mjs` の持ち主）。テンプレートの次の版で | 2026-12-19 | 完了（T-906） |
| H-902 | この節（T-901〜T-904）の G-09・G-10 の決まりが、D-番号のままだと新しいゲームの D-001 と番号がぶつかる。**PO が決めた（2026-12-19）**：シリーズ共通の決まりなので `docs/decisions.md` の S-08（版の上げ方と公開）・S-09（シリーズの案内）にした。この節（T-9xx）は記録として残る。新しいゲームで片付けるのは H-901 と同じく init の宿題 | 2026-12-19 | 完了 |
| H-903 | `tools/build.mjs` が版の形の不正（`0.2.0` など）と `<meta charset>` の数の違いで止まることは、T-902 の dev-ui と qa が作業用のコピーで手で確かめただけで、テストにはない。config の置き場所を差し替えられる口を作り、`tests/build/` に止まる場合のテストを足す（dev-ui） | 2026-12-19 | 完了（T-905） |
| H-904 | 見分けの関数の自己テストに、「`.pages.dev` を含むが終わりでない」例（`x.pages.dev.example.com` など）がない。見分けを「含む」に変えても10例が通ってしまう（T-903 の qa が見つけた。条件2の例は満たしているので合格）。例を1つ足す（dev-ui） | 2026-12-19 | 完了（T-905） |

## 宿題の直し（テンプレート 1.1.1）

この節はテンプレートの記録です（新しいゲームでは `tools/init-game.mjs` が消します。T-906）。

上の「G-09・G-10」の節の宿題 H-901・H-903・H-904 と、この節で見つけた H-905 を直し、テンプレートを 1.1.1 にする。計画：2026-12-19（pm）。宿題の表の状態は、qa の合格のあとに「完了」にする。

**PO が決めたこと（2026-12-19。テンプレートの記録に D-番号を増やさないため、ここに書く）**

- ゲームの版は **0.1.1 のまま上げない**。3つとも道具とテストの直しで、遊ぶ人が手にする `dist/index.html` が変わらない見込みのため（S-08 の「上げるのは main に入れるときだけ」を、「`dist/index.html` が変わらない取り込みでは上げない」と読む）。どのタスクにも「`dist/index.html` がコミット済みのもの（`1ff6433`）とバイト単位で同じ」を入れる。変わる直しが要るとわかったら、その場で止めて PO に上げる（そのときは 0.1.2）
- テンプレートの版（`template.json`）は **1.1.1**。`docs/template.md` の変更の記録に行を足すのは PO（T-907）
- `tools/init-game.mjs` の持ち主は PO。H-901 の実装は PO が書き、別に起動した qa が検証する（init の試験はテンプレートの外のコピーで）
- main に入れるかは、全部が終わったあとにユーザーに確かめる
- `tests/static/version.test.js` に「まだ公開していない形」を足すことを**承認した**：changelog の見出し0個＋目印の行（`まだ公開していません` で始まる）ちょうど1行＋config の版が `0.1` のときだけ受け入れる。目印の行の残り（見出しがあるのに目印がある）と、目印の2行以上は、新しく不合格にする（T-906 の完了条件 1〜3。回4 はこの承認で始めてよい）
- 宿題 H-905（init のあとに残るテンプレートの状況と検証の記録）は **T-906 に入れる**。init が `docs/status.md` を「新しいゲームを作った直後」の内容に書き直し、`docs/qa/log.md` と `docs/qa/device-check.md` のテンプレートの検証の行を消して表の頭だけにする。形は pm が決める（T-906 の完了条件 16〜19）。init が書き換える場所が見つからなければ、何も書かずに止まる（完了条件 8 と同じ方針）
- S-08 の読み方（`dist/index.html` が変わらない取り込みでは版を上げない）は、この節の1つめの記述のままとし、S-番号の文言は変えない

| # | タスク | 担当 | 状態 | 完了条件 |
| --- | --- | --- | --- | --- |
| T-905 | ビルドが止まる場合のテスト（H-903）と、見分けの関数の例（H-904） | dev-ui | 完了 | 下の「T-905 の完了条件」 |
| T-906 | init で版と changelog を始め直し、テンプレートの記録の節・状況・検証の記録を片付ける（H-901・H-905） | qa（テスト）→ PO（init・手順） | 完了 | 下の「T-906 の完了条件」 |
| T-907 | テンプレート 1.1.1 の記録と最終確認 | PO → qa | 未着手 | 下の「T-907 の完了条件」 |

### T-905 の完了条件（H-903・H-904。dev-ui）

見た目を変える画面：なし（`src/ui/` で変わるのは、検査用の1枚にだけ入る `selftest-screens.js`。基準画像は1枚も増えず、変わらない）。

H-903（ビルドが止まる場合をテストにする）

1. `tools/build.mjs` に、読む場所と書く場所を差し替える口がある：`--src <ディレクトリ>`（既定は `src/`。テンプレートの `index.html`、`styles/`、`engine/`（版の正の `engine/config.js` を含む）、`ui/` をこの下から読む）と `--out <ディレクトリ>`（既定は `dist/`。2枚をここに書く）。`--config <ファイル>` を足してもよい（既定は `<src>/engine/config.js`）。オプションなしの動きは今と同じ
2. `--src` を付けて `--out` を付けないとき、オプションの値がないとき、知らないオプションのときは、理由を出して止まる（終了コード1。別の src の中身で本物の `dist/` を上書きしないため）。止まるときは何も書かない（今のとおり、書き出しの前に止まる）
3. `tests/build/` に、止まる場合のテストがある（`build.test.js` に足すか、新しい `tests/build/stops.test.js`）。一時ディレクトリ（`os.tmpdir()` の下に `fs.mkdtempSync`）に `src/` を写し、写しを書き換えて `--src`・`--out` で回す。終わったら一時ディレクトリを消す。リポジトリの中にファイルを作らない
   - (a) 対照：写しただけ → 終了コード0。出た `index.html` が、ふつうにビルドした `dist/index.html` とバイト単位で同じ
   - (b) 正しい別の版（テストの中で、config の今の版と違う値を選ぶ。例：今の版の3つめを1つ上げる）→ 終了コード0。2枚の `<meta name="dopa-version">` の content がその版（config を `--src` の下から読んでいる証拠）
   - (c) 版の形の不正：`0.2.0`・`01.2`・`0.2.1.1`・`v0.2` と、文字列でない版（数の `0.2`）→ どれも終了コード1。エラー出力に、止まった理由（S-08 か、その版の文字）が出る。`--out` に `index.html` ができない
   - (d) `src/index.html` の写しの `<meta charset>` が0個、2個 → どちらも終了コード1。エラー出力に「ちょうど1つ」。`--out` に何もできない
   - (e) （足してよい）写しのテンプレートに `dopa-version` の meta を手で書いた、写しに config がない → 終了コード1
   - (f) どの場合も、本物の `dist/index.html` が前後でバイト単位で変わらない
   - テストに、テンプレートの版の数字（`0.1.1`）を直書きしない（版を上げてもテストが落ちない）
4. `node tools/build.mjs` のあと、`dist/index.html` がコミット済みのもの（`1ff6433`）とバイト単位で同じ（`git diff --quiet dist/index.html`）

H-904（見分けの関数の例を足す）

5. `src/ui/selftest-screens.js` の「タイトル：シリーズの見分けの関数」の例に、「含むが終わりでない」ホスト名を足す：`x.pages.dev.example.com` → `null`、`x.github.io.example.com` → `null`（ほかに足してよい例：大文字の `Dopa-Games.Pages.Dev` → `'link'`）。今の10例は消さない
6. `Dopa.ui.seriesLinkKind`（`src/ui/app.js`）は変えない。今の実装は終わりで見ているので、足した例に合格するはず。合格しなければ、直さずに報告する（`dist/index.html` が変わる直しになり、0.1.2 の判断が要るので PO に上げる）
7. `docs/api.md` 9節「タイトルのシリーズの案内」の `null` の例に、`x.pages.dev.example.com`・`x.github.io.example.com` を足した（pm が書いた。実装と自己テストが合うかを qa が見る）

共通

8. 触るのは `tools/build.mjs`、`tests/build/` の1〜2ファイル、`src/ui/selftest-screens.js` だけ。`node tools/gate.mjs --quick --shot` が全部合格

### T-906 の完了条件（H-901・H-905。qa（テスト）→ PO（init・手順））

新しいゲームを init で作った直後は「まだ公開していない」状態になる。そのときの `docs/changelog.md` は、`## ` の見出しが0個で、目印の行「まだ公開していません。…」が1行だけある形にする（下の 6）。いまの `tests/static/version.test.js` は、見出しが0個だと「見出しなし」と「changelog に版の見出しがない」で落ちる。だから qa がテストを直す（下の 1〜4）。これは物差しの形を1つ増やすことなので、回4 の前に PO の承認が要る（`CLAUDE.md`「検証の決まり」）。**PO が承認した（2026-12-19。この節の「PO が決めたこと」）**。

H-905 も T-906 に入れる（PO、2026-12-19）：init のあと、新しいゲームの最初のセッションの PO が最初に読む `docs/status.md` と、検証の記録（`docs/qa/log.md`・`docs/qa/device-check.md`）に、テンプレートの状況と検証の行を残さない（下の 16〜19）。どのテスト（`tests/`）もこの3つのファイルの中身を読まないこと（2026-12-19、pm が `grep` で確かめた）は、回6 の qa が改めて確かめる。

qa（回4。`tests/static/version.test.js`）

1. 「まだ公開していない形」を受け入れる：changelog の `## ` の見出しが0個で、`まだ公開していません` で始まる行がちょうど1つあれば、changelog の形は合格。このとき config の `version` は `0.1`（新しいゲームの始まりの版。`docs/template.md`）でなければならず、企画書の「バージョン：」の行・1節の表の版・表の「ver …」は config と同じ（今の整合のテストのまま）
2. 締めつけはゆるめない：見出しが0個で目印もない → 不合格（今のまま）。見出しが1つ以上あるのに目印の行が残っている → 不合格（最初の公開で消し忘れたのを捕まえる）。目印の行が2行以上 → 不合格。見出しがあるときの判定（形、新しい順、1〜3行、4か所の整合）は今のまま
3. 物差しの自己点検（今の「崩れた形を見逃さない」のテスト）に例を足す：まだ公開していない形 → 問題なし。目印＋見出し → 問題あり。目印が2行 → 問題あり。目印なしで見出し0個 → 問題あり（今の「見出しなし」）。まだ公開していない形で config が `0.1` でないことを捕まえる判定も、関数にして自己点検する（例：`0.1.1` → 問題あり）
4. テンプレート（公開済みの 0.1.1）では、今のテストが全部合格のまま。テンプレートの外のコピー（`$TMPDIR` の下。リポジトリの中に作らない）で、まだ公開していない形を手で作る（config・企画書の2か所を `0.1`、changelog を下の 6 の形）と合格し、config を `0.1.2` にすると落ちることを見る。触るのは `tests/static/version.test.js` だけ。回4 では `node --test tests/static/` だけを回し、ビルドとゲートは回さない（検証は回6）

PO（回5。`tools/init-game.mjs` と `docs/template.md`）

5. init が、`src/engine/config.js` の `const version = '…';` の行（ちょうど1つ）の版を `0.1` にする（同じ行のコメントの「ver …」も `0.1` に）。企画書（`docs/game-design.md`）の「バージョン：」の行と、1節の表の「バージョン」の行の先頭の版と「ver …」を `0.1` にする（表の行のほかの文は変えない）
6. init が `docs/changelog.md` をまるごと次の形に書き直す（`<名前>` は `--name`）。目印の行の書き出し `まだ公開していません` は、回4 の qa のテストと同じ文字にする

   ```
   # <名前> 変更の記録

   遊ぶ人向けの記録です。新しい順。版の上げ方は `docs/decisions.md` の S-08（正は `src/engine/config.js` の `version`）。

   まだ公開していません。最初に main に入れるときに、この行を消して「## 0.1（YYYY-MM-DD）」と「最初の版」を書きます。
   ```

7. init が `docs/backlog.md` の「テンプレートの記録」の節を消す：見出しのすぐ下に目印の行（書き出しが「この節はテンプレートの記録です」）を持つ `## ` の節を、見出しから次の `## ` の手前まで消す（いまは「G-09・G-10」とこの節の2つ）。`## M0 準備` と `## 宿題` は残す。消してから、今の H-001 の行の差し込み（「（まだない）」の行の置き換え）をする
8. 書き換える前に、5〜7 と 16〜18 の場所が全部見つかること（config の行がちょうど1つ、企画書の2行が各ちょうど1つ、changelog がある、backlog に `## 宿題` の「（まだない）」の行がある、`docs/status.md` がある、`docs/qa/log.md` と `docs/qa/device-check.md` の表の頭がそれぞれちょうど1つ）を確かめる。1つでも見つからなければ、どのファイルも書かずに止まる（終了コード1。名前の置き換えより前に確かめる）。`--dry` は、版（今の版 → `0.1`）、changelog、消す節の見出し、状況と検証の記録（書き直す `docs/status.md`、消す行の数）を出し、何も書かない。2回目とテンプレート本体では今のとおり止まる
9. ファイルの頭のコメント（することの一覧）と終わりの出力に、版・changelog・backlog の片付け・状況と検証の記録の書き直し（16〜18）を足す
10. `docs/template.md`「新しいゲームを始める」：3 に、init が版と changelog を始め直し、backlog のテンプレートの記録の節を消し、`docs/status.md` を作った直後の内容に書き直し、`docs/qa/log.md`・`docs/qa/device-check.md` を表の頭だけにすることを書く。4 の「版と変更の記録を始め直す（宿題 H-901 が済むまでは手で）」の段を消し、代わりに「最初に main に入れるとき：changelog の目印の行を消し、`## 0.1（日付）` と「最初の版」を書く。版は 0.1 のまま（S-08）」を書く（変更の記録の行は T-907）

検証（回6。回4 とは別に起動した qa）

11. テンプレートの外のコピーで init を試す（`$TMPDIR` の下。`git clone` したコピーは origin が `…/dopa-template` を指して init が止まるので、`git remote remove origin` するか、`.git` なしで写して `git init`）
    - `--dry`：何も書き換わらない（コピーの `git status --short` が空）。出力に版・changelog・消す節・状況と検証の記録が出る
    - 本番：config の版が `0.1`、企画書の2か所が `0.1`（「ver 0.1」）、changelog は見出し0個で目印の行が1行、`grep -n "0\.1\.1"` が config・企画書・changelog で0件。backlog に「G-09・G-10」と「宿題の直し（テンプレート 1.1.1）」の節がなく、`## M0 準備` と `## 宿題`（H-001 の行）が残る。`docs/status.md`・`docs/qa/log.md`・`docs/qa/device-check.md` が 16〜18 の形（19 の検索が0件）
    - そのあと、コピーで `node tools/build.mjs`（meta の content が `0.1`）、`node --test tests/`（`version.test.js` を含めて全部合格）、`node tools/check.mjs`、`node tools/gate.mjs --quick --shot` が合格（e2e はコピーでは回さない。init が title 系の基準画像12枚を消すのは 1.0.0 からの決まりで、H-001 で作り直す）
    - 2回目の init は止まる
12. 止まる場合：別のコピーで、config の `const version` の行を2つにする（か、企画書の「バージョン：」の行を消す）と、init が終了コード1で止まり、コピーのどのファイルも変わらない。`docs/qa/log.md` の表の頭の行を消したコピーでも、同じく止まって何も変わらない
13. 検出力：init のあとのコピーで、config を `0.1.2` にすると `version.test.js` が落ちる。changelog に `## 0.1（日付）` と1行を足して目印の行を残すと落ちる。目印の行を消して見出しもないと落ちる。戻す
14. テンプレート本体：`node tools/init-game.mjs --name 試験 --slug dopa-shiken --dry` が「テンプレート本体」で止まる。`node tools/gate.mjs --quick` が全部合格。`dist/index.html` が `1ff6433` とバイト単位で同じ。変わったのは `tools/init-game.mjs`・`docs/template.md`・`tests/static/version.test.js`（と `docs/qa/`）だけ。テンプレート本体の `docs/status.md` と `docs/qa/device-check.md` は変わっていない（init はテンプレート本体では動かない）
15. `docs/template.md` の新しい手順が、init のすることと合っている（手での始め直しの段が残っていない）

H-905（状況と検証の記録を、作った直後の形にする。PO が回5 で init に入れ、回6 の qa が 11・12 の試しの中で確かめる）

16. init が `docs/status.md` をまるごと次の形に書き直す（`<名前>` は `--name`、`<日>` は init を回した日、`<テンプレートの版>` は `template.json` の `version`）。言い回しは変えてよいが、中身の項目（作った直後であること、書いたのは init、M0 未着手、まだ公開していなくて版は `0.1`、テンプレートの版、次の一手）はそろえる。テンプレートのセッションの事柄（公開した版、G-09・G-10、T-9xx・H-9xx、ゲートの表、コミットの番号）は1つも入れない

   ```
   # <名前> 状況

   更新日：<日>

   **だれが・何から書いたか**：`tools/init-game.mjs` が、テンプレート（`necoak/dopa-template`）<テンプレートの版> から新しいゲームを作ったときに書いた。PMO はまだ書いていない（最初のセッションの終わりに PMO が書き直す）。

   いまのマイルストーン：**M0 準備（未着手）**。テンプレートから作った直後で、まだ公開していない（版は `0.1`。最初に main に入れるときに公開する。S-08）。

   このファイルは、次のセッションの PO が最初に読むものです。続けて `CLAUDE.md`、`docs/template.md` の「新しいゲームを始める」、`docs/dev-plan.md` の3節・5節・9節・11節、`docs/backlog.md` の M0 の節を読んでください。

   ## 次の一手

   1. （PO）`docs/template.md`「新しいゲームを始める」の 3 の残り（`node tools/gate.mjs --quick` と、`docs/backlog.md` の宿題 H-001 の基準画像）から 7 までを進める
   2. PM を起動して、M0 の計画と割り当て表を作らせる
   ```

17. init が `docs/qa/log.md` の、表の頭（`| 日 | タスク | 判定 |` で始まる行と、そのすぐ下の `| --- |` の行）より下の行をすべて消す。表の頭より上（見出しと「持ち主：qa。…」の段）はそのまま。ファイルの終わりは区切りの行と改行1つ
18. init が `docs/qa/device-check.md` の `## 項目` の節の表の、頭（`| # | 足した日 | タスク |` で始まる行と、そのすぐ下の `| --- |` の行）より下の行を、次の空行の手前まで消す。ほかの節（「確かめ方」「クラウドで自動で確かめているもの（参考）」）はそのまま
19. 検証（回6）：init のあとのコピーで
    - `grep -nE "0\.1\.1|G-09|G-10|T-90[0-9]|H-90[0-9]|ドパ雛形" docs/status.md docs/qa/log.md docs/qa/device-check.md` が0件
    - `docs/status.md` が 16 の項目をそろえ、日とテンプレートの版が実際の値（`template.json` の `createdFrom` と同じ）
    - `docs/qa/log.md` の表が頭の2行だけ、`docs/qa/device-check.md` の `## 項目` の表が頭の2行だけで、ほかの部分がテンプレートと名前の違いのほかは同じ（`diff` で見る）
    - `tests/`・`tools/` のどれもこの3つのファイルの中身を読まず、init のあとの `node --test tests/` と `node tools/gate.mjs --quick --shot` が合格（11 のとおり）
    - 表の頭だけの形に qa が1行を足しても表が崩れない（1行足して、Markdown の表として読めることを見て、戻す）

### T-907 の完了条件（テンプレート 1.1.1 の記録と最終確認）

1. （PO）`template.json` の `version` が `1.1.1`。`docs/template.md` の変更の記録に 1.1.1 の行（日付、H-901・H-903・H-904・H-905 の中身、元：テンプレート 1.1.0 の宿題）。ゲームの版（0.1.1）と `docs/changelog.md` は変えない
2. （qa）`node tools/gate.mjs`（`--quick` なし。ビルド・テスト・静的チェック・e2e・バランスの全部）が全部合格で、「回していないもの」「注意」の行がない。`dist/index.html` が `1ff6433` とバイト単位で同じ（`git diff --quiet 1ff6433 -- dist/index.html`）。config の版が `0.1.1`、`docs/changelog.md` が `1ff6433` から変わっていない。`docs/qa/log.md` に合格の行
3. （PO）作業ブランチでコミットして push。main に入れるかは、ユーザーに確かめてから（入れても公開の版は 0.1.1 のまま。ハブの一覧の版を直す報告は要らない）

### 割り当て表

全部の回に共通：リポジトリは dopa-template（最初に `git rev-parse --show-toplevel` で確かめる）。作業ブランチは `claude/kind-gates-5klqdw`。読むもの：`CLAUDE.md`、`docs/decisions.md` の S-08・S-09、この節（PO が決めたことと、タスクの完了条件）、上の「G-09・G-10」の節の宿題の表（H-901・H-903・H-904）と、この節の下の H-905。ゲームの版は 0.1.1 のまま上げない。`dist/index.html` が変わる直しが要るとわかったら、その場で止めて報告する（PO が 0.1.2 にするかを決める）。成果物と `src/` に `http://`・`https://`・`//ホスト名` を入れない。テンプレートの外のコピーと一時ファイルは `$TMPDIR`（か各自のスクラッチ）の下に作り、リポジトリの中に作らない。このセッションでは `npm run e2e -- --check` が OK（2026-12-19、pm が確かめた）。e2e が回せないセッションになったら：e2e を飛ばし、qa が `node tools/shot.mjs` と `node tools/shot.mjs --sizes 320x568` の画像と自己テストの結果で同じことを見る。基準画像の確認は宿題として、この節の下に行を足す。

| 回 | タスク | 担当 | 並行 | 依存 | 見た目を変える画面 | 指示の要点 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | T-905 | dev-ui | — | — | なし | 完了条件 1〜8。触るのは `tools/build.mjs`、`tests/build/build.test.js`（か新しい `tests/build/stops.test.js`）、`src/ui/selftest-screens.js` だけ。`src/ui/app.js`・`src/index.html`・`src/styles/` は変えない。読むもの：`tools/build.mjs` の頭のコメント、`tests/build/` の3ファイル、`docs/qa/log.md` の T-902 の行（手で確かめた止まる場合の一覧）と T-903 の行（検出力の穴）、`docs/api.md` 9節。終わる前に `node tools/gate.mjs --quick --shot` と、`node tools/build.mjs` のあとの `git diff --quiet dist/index.html` |
| 2 | T-905 の検証 | e2e → qa | — | 回1 | — | e2e：`npm run e2e` を2回続けて全部合格（今は52件）。`git status --short tests/e2e/` が空（基準画像は1枚も増えず、変わらない）。`targets` の増減なし。自己テスト「シリーズの見分けの関数」が12例以上で合格。qa：完了条件 1〜8。検出力を壊して確かめて戻す：(i) `seriesLinkKind` を「`.pages.dev` を含む」に変えると、見分けの関数の自己テストが落ちる（足した例が捕まえる。今の10例だけでは通ることも見る）、(ii) `tools/build.mjs` の版の形の検査を外すと (c) が、`<meta charset>` の数の検査を外すと (d) が落ちる。戻したあとビルドし直し、`git status --short` が検証の前と同じで、`dist/index.html` が `1ff6433` と同じ。一時ディレクトリが残っていない。`node tools/gate.mjs --quick` |
| 3 | T-905 のコミット | PO（または pm） | — | 回2 が合格 | — | `T-905: ビルドが止まる場合のテストと、見分けの関数の例を足す`。入れるもの：`tools/build.mjs`、`tests/build/` の変更、`src/ui/selftest-screens.js`、`docs/api.md`（9節の例）、`docs/qa/`、`docs/backlog.md`（この計画と、G-09・G-10 の節の目印の行。H-903・H-904 を「完了」に）。`dist/index.html` は変わらないので入らない。push |
| 4 | T-906（テスト） | qa | — | 回3（PO の承認は済み。2026-12-19。この節の「PO が決めたこと」） | なし | 完了条件 1〜4。触るのは `tests/static/version.test.js` だけ。目印の行の書き出しは `まだ公開していません`（完了条件 6 の形）。`node --test tests/static/` だけを回す（ビルド・ゲートは回さない）。足した判定と自己点検の例を報告に書く（回5 の PO と回6 の qa が読む）。`docs/qa/log.md` には書かない（検証は回6） |
| 5 | T-906（init と手順） | PO | — | 回4 | なし | 完了条件 5〜10 と 16〜18（H-905：`docs/status.md` を作った直後の形に書き直し、`docs/qa/log.md`・`docs/qa/device-check.md` を表の頭だけにする。書き換える場所が見つからなければ何も書かずに止まる）。`tools/init-game.mjs` と `docs/template.md` だけ。init はテンプレート本体では動かないので、試しは `$TMPDIR` のコピーで（`git remote remove origin`）。ビルドとゲートは本体では回さない |
| 6 | T-906 の検証 | qa（回4 とは別に起動） | — | 回5 | — | 完了条件 1〜19。回4 の報告と回5 の差分を読む。コピーでの init の試し（`--dry`・本番・2回目・止まる場合。状況と検証の記録の形と、表の頭がないときに止まることを含む）、コピーでのテストとゲート、検出力、テンプレート本体のゲート（`--quick`）と `dist/index.html` のバイト比較。`docs/qa/log.md` に行 |
| 7 | T-906 のコミット | PO（または pm） | — | 回6 が合格 | — | `T-906: init で版と変更の記録を始め直し、状況と検証の記録を片付ける`。入れるもの：`tools/init-game.mjs`、`docs/template.md`、`tests/static/version.test.js`、`docs/qa/`、`docs/backlog.md`（H-901・H-905 を「完了」に）。push |
| 8 | T-907（記録） | PO | — | 回7 | なし | 完了条件 1。`template.json` と `docs/template.md` の変更の記録だけ |
| 9 | T-907 の検証（最終） | qa | — | 回8 | — | 完了条件 2。`node tools/gate.mjs`（`--quick` なし）。H-901・H-903・H-904・H-905 の宿題の中身が、T-905・T-906 で全部片付いたかを宿題の表の文と突き合わせる。`template.json` の版と変更の記録の行が合うか |
| 10 | T-907 のコミット | PO | — | 回9 が合格 | — | `T-907: テンプレート 1.1.1 の記録（宿題 H-901・H-903・H-904・H-905）`。push。この節の状態を「完了」に。main に入れるかをユーザーに確かめる |

### この直しで見つけたこと（PO が扱いを決める）

| # | 中身 | 足した日 | 状態 |
| --- | --- | --- | --- |
| H-905 | init で作った新しいゲームに、テンプレートの `docs/status.md` がそのまま残る。いまの `docs/status.md` は G-09・G-10 のセッションの状況（「公開した版：ドパ雛形 0.1.1」など）で、init が名前だけを替えると「<新しいゲーム> 0.1.1 を公開済み」と読めてしまう（新しいゲームの最初のセッションの PO が最初に読むファイル）。`docs/qa/log.md` のテンプレートの検証の行も同じく残る。init で「テンプレートから作った直後」の形に書き直すか、`docs/template.md` の手順に入れるか。T-906 に入れるなら完了条件を足す（pm）。**PO が決めた（2026-12-19）**：T-906 に入れる（T-906 の完了条件 16〜19） | 2026-12-19 | 完了（T-906） |

## 宿題

| # | 中身 | 足した日 | 状態 |
| --- | --- | --- | --- |
| （まだない） | | | |
