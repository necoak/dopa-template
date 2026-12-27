# ドパシリーズのテンプレート：使い方と変更の記録

持ち主：PO。このファイルは、テンプレートから作ったリポジトリでも書き換えずに残します（`tools/init-game.mjs` は、このファイルの名前を替えません）。どの版から作ったかは `template.json` の `createdFrom` にあります。

## テンプレートに入っているもの

| 分類 | 中身 | ゲームごとに |
| --- | --- | --- |
| 体制 | `CLAUDE.md`、`.claude/agents/` の7体（PM・シニアPM・PMO・dev-engine・dev-ui・qa・e2e）、`.claude/settings.json`（外部通信とパッケージの取得の禁止） | 名前だけ替わる。中身はそのまま使う |
| 文書 | `docs/dev-plan.md`（体制・ゲート・クラウド環境・キックオフ文）、`docs/decisions.md`（シリーズ共通の S-01〜S-09）、`docs/changelog.md`（遊ぶ人向けの変更の記録。S-08）、`docs/api.md`、`docs/backlog.md`（M0 のひな形）、`docs/status.md`、`docs/qa/` | 企画書と api.md の3〜8節は書き直す |
| 道具 | `tools/build.mjs`・`minify.mjs`（1枚のHTML）、`check.mjs`（静的チェック）、`shot.mjs`（スクリーンショットと自己テスト）、`e2e.mjs`（画面の回帰テスト）、`gate.mjs`（全ゲートを1つの表に）、`sim.mjs`（不変条件）、`cloud-setup.sh`（クラウドのセットアップ）、`protect-repo.mjs`（GitHub のリポジトリの保護。ユーザーが手元で動かす） | `check-words.mjs`（禁止語）と `sim.mjs` の不変条件の節は書き直す。ほかはそのまま |
| テスト | `tests/static/`（体制の整合と、物差しを緩めさせない見張り）、`tests/build/`、`tests/flow/selftest-power.test.js`（自己テストの検出力）、`tests/e2e/` | エンジンと通しプレイのテストは書き直す |
| 見本のゲーム | `src/engine/`（config・rng・util・slot・engine・save・sim）、`src/ui/`（タイトル・プレイ・結果の3画面と、自己テスト・見本）、`docs/game-design.md` | M0〜M2 で、このゲームの中身に置き換える |

## 新しいゲームを始める

1. **GitHub でリポジトリを作って保護する**（ユーザーが行う）：`necoak/dopa-template` の「Use this template」で、**公開**のリポジトリ（例：`necoak/dopa-ekiden`）を作る。ブランチは main だけでよい（「Include all branches」は付けない）。非公開にすると、無料のプランでは保護ができない

   テンプレートから作っても、GitHub の保護の設定は引き継がれない。作ったら、自分のパソコンで新しいリポジトリを取ってきて、1回だけ保護する（GitHub CLI の `gh` に、リポジトリの管理者でログインしておく）：

   ```
   gh repo clone necoak/dopa-ekiden
   cd dopa-ekiden
   node tools/protect-repo.mjs --dry   # 何をするかと今の状態を見る（変えない）
   node tools/protect-repo.mjs
   ```

   ルールセット「main protect」（main の削除・強制 push・プルリクエストなしの push を止める。承認は0人でよい）を作り、Secret scanning と push protection を有効にして、GitHub から読み直した結果を表で出す。表がすべて OK なら済み。何度動かしてもよい（済んでいるものは変えない）。非公開のリポジトリと、デフォルトブランチが main でないリポジトリでは、何も変えずに止まる。手元に写しを取ってこなくても、ほかのドパのリポジトリの写しで `--repo necoak/dopa-ekiden` を付けて動かせる。保護したあとは、main に入れるのはプルリクエストで（S-08 の (5)）
2. **クラウド環境**：`docs/dev-plan.md` 9節のとおり。リポジトリは新しいもの1つだけ（S-05）。セットアップスクリプトは `tools/cloud-setup.sh` の中身（どのゲームでも同じ）
3. **名前を替える**（最初のセッションで PO が行う）：

   ```
   node tools/init-game.mjs --name ドパ駅伝 --slug dopa-ekiden --tagline "ドーパミン駅伝" --dry   # 何が替わるかを見る（書き換えない）
   node tools/init-game.mjs --name ドパ駅伝 --slug dopa-ekiden --tagline "ドーパミン駅伝"
   node tools/gate.mjs --quick
   ```

   名前の入ったタイトルの画面の基準画像は消えます。そのあとの `node tools/gate.mjs --quick` で、e2e が新しい基準画像を書き足します（その回は title・title:series-link・title:moved の12件が不合格、次の回から合格し、「注意：コミットされていない基準画像12枚」が出る）。書き足された画像を、テストエージェント（e2e）と qa が見て判定してから、コミットに入れます（`docs/backlog.md` の宿題 H-001）。GitHub の持ち主が `necoak` でないときは `--owner` を付けます

   init は、まだ公開していない状態からも始め直します（S-08）。版を `0.1` に戻し（`src/engine/config.js` の `version`、企画書の「バージョン：」の行と1節の表）、`docs/changelog.md` を見出しなしの「まだ公開していません。…」の1行だけにし、`docs/backlog.md` のテンプレートの記録の節（見出しのすぐ下に「この節はテンプレートの記録です」とある節）を消し、`docs/status.md` を作った直後の内容に書き直し、`docs/qa/log.md`・`docs/qa/device-check.md` をテンプレートの検証の行を消した表の頭だけにします。書き換える場所が1つでも見つからなければ、どのファイルも書かずに止まります（`--dry` で何が替わるかを先に見られます）
4. **企画書を書く**：`docs/game-design.md` を新しいゲームの中身に書き直す。節の名前（とくに「バランス設計」「画面の決まり（シリーズ共通）」「権利」「MVPのスコープ」）はそのまま使う
   - **最初に main に入れるとき**（公開。S-08）：`docs/changelog.md` の「まだ公開していません。…」の行を消し、`## 0.1（日付）` と「最初の版」を書く。版は `0.1` のまま。そのあとは、遊ぶ人の1枚（`dist/index.html`）が変わる取り込みのたびに版を1回上げ、changelog の先頭に見出しを足す
   - **シリーズの案内の文言**（S-09）は `src/ui/app.js` の先頭の `SERIES` の1か所にある。ゲームに合わせて変える語（移転の案内の「名鑑」など）があれば、ここだけを直す
5. **e2e の承認を記録する**：S-01 の e2e を、このゲームでも使ってよいかをユーザーに確かめ、`docs/decisions.md` の「ユーザーが決めたこと」に書く
6. **コミットして push**：`T-000: テンプレート（版）から作る` のような1コミットにする
7. **M0 から始める**：`docs/dev-plan.md` 11節のキックオフ文で、PM に M0 の計画を作らせる

## 直したものをテンプレートに戻す

あるゲームで、シリーズ共通の部分（体制、道具、`tests/static/`、`tests/build/`、`tests/e2e/` の下ごしらえ、自己テストの共通の項目）を直したら：

1. そのゲームの `docs/decisions.md` に D-番号で記録する（S-番号を変えるなら「S-xx を変える」と書く）
2. PO が、テンプレートにも戻すかを決める。戻すなら、テンプレートのリポジトリで同じ直しを入れ、下の「変更の記録」に1行足し、`template.json` の `version` を上げる（直しの大きさで 1.0.1 ／ 1.1.0 ／ 2.0.0）
3. ほかのゲームへの反映は急がない。直したいときに、そのゲームの `template.json` の `createdFrom.version` と、ここの記録を見比べて取り込む

テンプレートに戻さないもの：ゲームの規則、数値、画面、禁止語の題材のグループ、不変条件。

## 変更の記録

| 版 | 日 | 中身 | 元 |
| --- | --- | --- | --- |
| 1.2.0 | 2026-12-27 | GitHub のリポジトリの保護。`tools/protect-repo.mjs`（ユーザーが手元で gh を使って動かす。エージェントは動かさない）が、ルールセット「main protect」（main の削除・強制 push・プルリクエストなしの push を止める。承認は0人）を作り、Secret scanning と push protection を有効にして、読み直して確かめる。テンプレートから作っても GitHub の保護の設定は引き継がれないため。「新しいゲームを始める」の 1 を、公開のリポジトリを作って保護する手順にした（無料のプランでは非公開のリポジトリにルールセットが使えない）。S-08 の (5) を、main を早送りで push する形から、プルリクエストでマージする形に変えた（保護した main には直接 push できない）。`CLAUDE.md`「Git」に main の保護の1行を足した。テンプレートのリポジトリを GitHub のテンプレート（「Use this template」）にした。見本のゲームの版（0.1.1）と `dist/index.html` は変えていない。回したのは `node --test tests/` と、`tools/protect-repo.mjs` を保護済みのリポジトリで動かすところまで（e2e・qa の検証はしていない） | ユーザーの依頼（2026-12-27。ドパシリーズの全リポジトリを同じ形で保護した） |
| 1.1.1 | 2026-12-19 | 1.1.0 の宿題の直し。H-901・H-905：`tools/init-game.mjs` が新しいゲームを「まだ公開していない」状態から始め直す（版を 0.1 に、`docs/changelog.md` を「まだ公開していません」の1行に、backlog のテンプレートの記録の節を消す、`docs/status.md` を作った直後の内容に、`docs/qa/log.md`・`docs/qa/device-check.md` を表の頭だけに。書き換える場所が欠けていれば何も書かずに止まる）。`tests/static/version.test.js` がまだ公開していない形を受け入れる。H-903：`tools/build.mjs` に `--src`・`--out`・`--config`、ビルドが止まる場合のテスト `tests/build/stops.test.js`（一時ディレクトリで回し、本物の dist に触れない）。H-904：見分けの関数の自己テストの例を14例に。見本のゲームの版（0.1.1）と `dist/index.html` は変えていない。T-905〜T-907 は実装と別の e2e・qa が検証した | テンプレート 1.1.0 の宿題 |
| 1.1.0 | 2026-12-19 | シリーズ共通の依頼 G-09・G-10 を入れた。G-09（S-08）：版の形と上げ方（正は `src/engine/config.js`、上げるのは main に入れる＝公開するときだけ）、`docs/changelog.md`、ビルドが `dist` の `<head>` に `<meta name="dopa-version">` を書き入れる（ビルドのテストと版の整合のテスト `tests/static/version.test.js`）。G-09 に合わせて見本のゲームを 0.1.1 にした。G-10（S-09）：タイトルのシリーズの案内（`.pages.dev` でリンク `../`、`.github.io` で移転の案内、それ以外は何も出さない）、見本 `title:series-link`・`title:moved`、自己テスト。T-901〜T-904 は実装と別の e2e・qa が検証した。宿題 H-901（init で版と changelog を始め直す）・H-903・H-904 は次の版で | ハブ `necoak/dopa-games` G-09・G-10 |
| 1.0.0 | 2026-12-09 | 初版。ドパ拳（`necoak/dopa-boxing`）の M1.5 の体制・道具・テストを抜き出し、ゲーム固有の部分（禁止語、不変条件、エンジン、画面）を差し込み口と見本のゲームに置き換えた。決定の番号は S-01〜S-07 に付け直した。作った人とは別の検証役が、ゲート（全部）・ドパ拳の残りの検索・文書の突き合わせ・init の試験（テンプレートの外のコピーで）を行い、指摘9件を直した | ドパ拳 2ffa1c7 |
