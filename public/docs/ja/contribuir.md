# Aresta Climb への貢献方法

**Aresta Climb** は、クライマーによるクライマーのためのオープンソースエコシステムです。山の記憶を守り、開拓者や現地団体の活動を称え、信頼できるトポを岩場の取り付きまで **100% オフライン** で届けることを目指しています。

コードを 1 行も書かなくても、互いに補完し合う 3 つの方法で貢献できます。

---

## 1. エリア・セクターのマッピングとルート修正（プログラミング不要）

実際に岩場へ通っている方、ルートを開拓した方、あるいはグレード・プロテクション・アプローチ情報の古さに気付いた方へ：

- **Aresta Editor（デスクトップ版）から：** [Windows、macOS、Linux 対応の Aresta Editor](/editor) を無料でダウンロードし、写真上にベクターのラインを描画して技術情報を調整し、送信ボタンをクリックするだけで、アプリが自動的にレビュー提案を作成します。
- **モバイルアプリから：** ルートやセクターの画面にあるフィードバックボタンをタップして、現地での修正依頼や安全アラートを報告できます。
- **トポ作成者・開拓者の自律管理：** トポの作成者や現地の開拓者の方は、[`aresta_db` の作成者向けガイド](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md)をご覧いただくことで、ご自身のセクターに対する提案を直接承認・レビューできます。

---

## 2. アイデアの提案と新機能の起案（PMA）

手戻りを防ぎ、エコシステムのすべての進化を実装前に皆で検討するため、**Aresta 改善提案（PMA：Propostas de Melhoria do Aresta）** を採用しています。

### ステップ A — まだ漠然としたアイデアですか？まずは GitHub Discussions へ
現地での課題や、コミュニティと一緒に練り上げたい初期アイデアがありますか？
- **[Aresta Climb の GitHub Discussions](https://github.com/orgs/aresta-climb/discussions)**（**Ideias** カテゴリ）で自由にトピックを立ててください。コードやアーキテクチャの知識は不要です。

### ステップ B — 構造化された改善案を提案する（`PMA-NNNN`）
すべての新機能や共有コントラクトの変更は、**[`aresta_api` リポジトリの `pmas/` ディレクトリ](https://github.com/aresta-climb/aresta_api/tree/main/pmas)** にドキュメントとして起案されます。テンプレート **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** に従い **2 層構造** で作成します（完全な技術提案には `pmas/anexos/PMA-NNNN-anexo-tecnico.md` の **必須技術付属書** を添付します）：

1. **第 1 層 — プロダクトビジョンとユーザー体験（誰でも読み書き可能）：**
   アイデアの概要、解決する課題、実際の動作（オフライン時の挙動を含む）、および **スコープ外** とする事項を平易な言葉で説明します。
   > **第 1 層だけを記入して誰でも PMA を起案できます！** ヘッダーに `- **Status**: Rascunho` を追加し、ドキュメントの区切り線でそのまま終了すれば大丈夫です（第 2 層と技術付属書は省略可能）。技術設計の部分は Pull Request のレビュー中にメンテナーが一緒に作成をサポートします。
2. **第 2 層 — 平易な言葉によるエンジニアリング解説＋必須技術付属書：**
   裏側でどのように動作するかを軽快なストーリー形式で説明し（ファイル名やルートの羅列は避けつつ採用技術や判断理由を記載）、却下した代替案やリスクを記録し、影響を受けるリポジトリとコントラクトの一覧で締めくくります。低レベルの技術詳細（`.proto` フィールド、SQL/RLS、ルート、ファイル一覧、テスト戦略）は、**[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)** に従う必須技術付属書（`pmas/anexos/PMA-NNNN-anexo-tecnico.md`）に集約します。
   > **冗長な `Status` フィールドは不要です：** PMA がオープンな Pull Request にある間はレビュー中のドラフトであり、`aresta_api` の `main` ブランチに統合された時点で公式承認となります。`- **Status**:` を記載するのは例外的な場合のみです（第 1 層のみの `Rascunho`、取り下げ時の `Rejeitada`、または `Substituída por PMA-NNNN`）。

**番号の競合を避けて PMA に採番する方法：**
- ブランチで執筆している間は、ファイル名を `pmas/PMA-0000-nome-curto.md` および `pmas/anexos/PMA-0000-anexo-tecnico.md` としておきます。
- `aresta-climb/aresta_api` で Pull Request を作成したら、PR 番号そのものの 4 桁を使用します（例：GitHub で PR `#72` が作成された場合、`PMA-0072-nome-curto.md` および `anexos/PMA-0072-anexo-tecnico.md` にリネームします）。
- **AI エージェント（Antigravity、Claude Code、Cursor）をお使いですか？** 当社のリポジトリには専用スキルが用意されています。全リポジトリを横断してアイデアを調査する `/explorar-pma`、エッジケースを徹底的に検証する `/grill-me`、`aresta_api` で Pull Request を生成・作成する `/propor-pma`、そして `main` 承認後の実装を行う `/implementar-pma` を活用できます。

---

## 3. コード、バグ修正、エンジニアリングでの貢献

当社のソースコードは **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**、トポの構造化メタデータおよびコミュニティデータは **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)** のもとで配布されています。

### 実装前に PMA が必要になるのはどのような場合ですか？

| 貢献の種類 | 必要なフロー |
|---|---|
| **新機能、新しい UI フロー、またはコントラクト変更** | **1.** `aresta_api/pmas/` で承認済みの PMA → **2.** 対象リポジトリの `openspec/` でのローカル仕様作成 → **3.** TDD による実装＋Pull Request |
| **バグ修正、Sentry クラッシュ対応、パフォーマンス最適化、または内部リファクタリング** | **ダイレクトファストトラック：** TDD＋説明欄に *Dispensa PMA* を明記した Pull Request（技術的な OpenSpec の作成は任意） |

### 譲れない技術基準（`AGENTS.md`）

いずれかのリポジトリ（`aresta_app`、`aresta_db`、`aresta_backend`、`aresta_api`、`fixalog`、または `arestaclimb.com`）でコードの Pull Request を作成する前に、プロジェクトルートにある `AGENTS.md` をお読みください：

1. **すべてブラジルポルトガル語で記述：** ドキュメント、コメント、クラス名、関数名、変数名、コミットメッセージのすべて。
2. **TDD（*Red-Green-Refactor*）および 1:1 の 100% カバレッジ：** 実装前に失敗するテストを書き、すべての本番ファイルに対して実際の公開振る舞いを検証する対応テストファイルを用意します（内部コードに対するモックは禁止）。
3. **本番コードでのダミーデータ完全禁止：** 捏造されたプレースホルダーや手作業の推定値を本番コードに含めることは禁止です。実測値がない場合は利用不可の実態を明示的に表示します。
4. **すべて Pull Request 経由＋DCO 署名（`-s`）＋SPDX ヘッダー：** `main` ブランチへの直接 push は行いません。すべてのコミットに `git commit -s -m "..."`（Developer Certificate of Origin v1.1）で署名し、コードファイルには SPDX ヘッダー `MPL-2.0` を維持してください。

---

## オープンデータとライセンス

Aresta Climb エコシステムでは、ソースコード、オープンなコミュニティデータ、および第三者の気象データ層のライセンスを明確に分離しています（公式公開文書 **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** および **[`aresta_db` のライセンス・著作権サマリー](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)** を参照）：

- **ソースコード：** **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)** のもとでライセンスされています。
- **トポの構造化メタデータ（`aresta_db`）および動的コミュニティデータ（`dinamico.arestaclimb.com`）：** **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)** のもとでライセンスされています。
  - **エリア別のオープンなコミュニティデータの取得先：** 各エリアのグレード投票、ベータコメント、有効な安全アラートは、コンパクトなバイナリ形式（`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`）および **1:1 で対応する人間可読な YAML ミラー**（`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`）として定期的に公開されます。
  - **必須のクレジット表記：** *"Aresta Climb (arestaclimb.com) のコミュニティデータを含み、ODbL 1.0 ライセンスのもとで提供されています。"*
  - **プライバシーに関する注記：** コミュニティパッケージは最新の公開状態を反映したものであり、`aresta_db` の Git 履歴にはエクスポートされません。削除予約中または削除完了済みのアカウントによる投稿は、定期的な再公開時に除外されます。
- **気象データおよびグローバル動的インデックス（`v1/picos/{pico_id}/previsao.*` および `v1/indice.*`）：** ODbL 1.0 の対象 **外** です。**[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** に詳述されているとおり、元の気象データ提供元（**ECMWF/Open-Meteo**、**MET Norway CC BY 4.0**、**CEMADEN**、**INMET**、**RainViewer**、**NASA FIRMS/INPE**、および **Google DeepMind PARDIG**）のライセンスと帰属表示に全面的に従います。

---

## GitHub 上の主要リポジトリ

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api):** 正規コントラクト（`proto`、`sql`、`openapi`）、**PMA ハブ（`pmas/`）**、および **GitHub Discussions**。
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app):** Flutter 製の Android・iOS 向けモバイルアプリ（オフラインファースト）。
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db):** オープンなトポデータベース、パッケージコンパイラ、および **Aresta Editor**（Python / Qt）。
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend):** エッジ向け Cloudflare Workers および Supabase Edge Functions。
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog):** 固定支点の技術監査および鑑定レポート作成アプリ。
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com):** 公式ポータルサイトおよび公開法務ドキュメント。
