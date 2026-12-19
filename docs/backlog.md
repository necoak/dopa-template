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

ハブ（`necoak/dopa-games`）の G-09・G-10 を入れて、**0.1.1** で main に入れる（公開）。決定は `docs/decisions.md` の S-08（版の上げ方と公開）・S-09（シリーズの案内）。マイルストーンの外の依頼なので、タスクの番号は T-9xx にする。計画：2026-12-19（pm）。

| # | タスク | 担当 | 状態 | 完了条件 |
| --- | --- | --- | --- | --- |
| T-901 | 版を 0.1.1 にする（config が正。そのあと文書を合わせる） | dev-engine（config）→ PO（文書） | 完了 | 下の「T-901 の完了条件」 |
| T-902 | `dist` の `<head>` に版の meta を書き入れる | dev-ui | 完了 | 下の「T-902 の完了条件」 |
| T-903 | タイトルのシリーズの案内（出し分け・見本2つ・自己テスト） | dev-ui | 完了 | 下の「T-903 の完了条件」 |
| T-904 | テンプレートの記録と、main への取り込み（公開） | PO | 未着手 | 下の「T-904 の完了条件」 |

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
| H-901 | `tools/init-game.mjs` で新しいゲームを作ると、テンプレートの版（config の `0.1.1`、企画書のバージョン）と `docs/changelog.md` の 0.1.1 の履歴（名前だけ新しいゲームに置き換わる）を引き継いでしまう。init で、config の `version` と企画書のバージョンを `0.1` に戻し、`docs/changelog.md` を見出しだけ（「まだ公開していない」）にするのがよい。直すのは PO（`tools/init-game.mjs` の持ち主）。テンプレートの次の版で | 2026-12-19 | 未着手 |
| H-902 | この節（T-901〜T-904）の G-09・G-10 の決まりが、D-番号のままだと新しいゲームの D-001 と番号がぶつかる。**PO が決めた（2026-12-19）**：シリーズ共通の決まりなので `docs/decisions.md` の S-08（版の上げ方と公開）・S-09（シリーズの案内）にした。この節（T-9xx）は記録として残る。新しいゲームで片付けるのは H-901 と同じく init の宿題 | 2026-12-19 | 完了 |
| H-903 | `tools/build.mjs` が版の形の不正（`0.2.0` など）と `<meta charset>` の数の違いで止まることは、T-902 の dev-ui と qa が作業用のコピーで手で確かめただけで、テストにはない。config の置き場所を差し替えられる口を作り、`tests/build/` に止まる場合のテストを足す（dev-ui） | 2026-12-19 | 未着手 |
| H-904 | 見分けの関数の自己テストに、「`.pages.dev` を含むが終わりでない」例（`x.pages.dev.example.com` など）がない。見分けを「含む」に変えても10例が通ってしまう（T-903 の qa が見つけた。条件2の例は満たしているので合格）。例を1つ足す（dev-ui） | 2026-12-19 | 未着手 |

## 宿題

| # | 中身 | 足した日 | 状態 |
| --- | --- | --- | --- |
| （まだない） | | | |
