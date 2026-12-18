# リポジトリ全体監査 — 2026-12-18（v0.1.18）

## 監査基準
- Repository: `v3n1l/Mellojoy-Quick-Purchase`（Public）
- main SHA: `8f5df87d0f1d4dc7c9f6ef555a74b6e84b26853e`
- Recursive Git tree: 266 entries、`truncated=false`
- Manifest / package / package-lock version: `0.1.18`（3ファイル一致）
- Node.js: `>=24 <25`、Playwright: `1.66.0`
- Canonical catalog: 114 records（103 leaf + 11 parent）。`enabledForPurchase: true` は0件。
- 実サイト監視、Product JSON取得、Cart / Checkout通信、注文確定、決済は本監査では実施していない。

## 結論
v0.1.18の実装コード・Manifest・package metadata・lockfile・main CIは一致している。Checkout critical-path専用PR #382はmainへ統合済みで、Linux / Windowsのmock E2Eを通過している。一方、README / handoff / roadmap / test-planに古いPR状態・旧version・旧Playwright version・古い実測説明が残っていたため、本監査PRで同期する。

## Version / catalog / release artifact
| 項目 | 実体 | 判定 |
|---|---|---|
| `extension/manifest.json` | 0.1.18 | 一致 |
| `package.json` | 0.1.18 | 一致 |
| `package-lock.json` root | 0.1.18 | 一致 |
| Playwright | 1.66.0 | package / lock / workflow cache keyと整合 |
| catalog | 114 records | CI同期検証対象 |
| purchase enabled | 0 records | commit済みcatalogは全件OFF |
| GitHub Release | 未作成 | 正式ReleaseではなくActions artifactを配布経路とする |

- main Validate run `50209024571` のPackage Extension artifact: `Mellojoy-Quick-Purchase-0.1.18`、195,308 bytes、artifact ID `17188135978`、期限 `2027-01-17T02:23:59Z`。
- 同runの114-record Checkout report artifact ID `17188265795`、21,898 bytes。
- artifactは[main Validate run](https://github.com/v3n1l/Mellojoy-Quick-Purchase/actions/runs/50209024571)から取得できる。GitHub Releaseは公開されていない。

## Main CI / PR照合
| 対象 | 状態 |
|---|---|
| Validate / Chromium E2E / Package Extension — run 50209024571 | success |
| Windows Chrome for Testing — run 50209024531 | success |
| CodeQL — run 50209024508 | success |
| Official Product JSON audit | workflow条件によりskip。successと扱わない |
| PR #378 / #379 / #380 | mainへ依存順にmerge済み |
| PR #382 | mainへmerge済み。Checkout critical-path retry optimization |
| PR #381 | superseded stackとしてclosed / unmerged |
| PR #357 | Open / Draft / mergeable=false。Z085 child Variant ID未確定 |
| PR #257 / #259 | Closed / unmerged |

PR #357は現行mainより古いbaseを持ち、Z085のchild Variant IDを確定できていない。購入対象OFF・Variant未登録を維持し、公式Product JSON等の独立根拠とcurrent-main再検証なしにmergeしない。

## Checkout critical-path変更と証拠
PR #382は購入経路のProduct JSON HTTP 404 retryを4 total attemptsから2 total attempts（初回＋350ms後の1回）へ短縮し、公式商品ページHTML fallbackを維持した。対象はpost-detection prefetchとbatch preflight。timeout / TypeError / 429 / other 4xx / 5xx behaviorは変更していない。

| Fixture | 変更前 | 変更後 | 注記 |
|---|---:|---:|---|
| A035 404→HTML fallback→Checkout document arrival（Linux） | 1,399ms (#379) | 628ms (#382) | 同一offline fixture、771ms短縮 |
| A035 404→HTML fallback→Checkout document arrival（Windows） | — | 651ms (#382) | pre-change Windows値なし |
| single-item success fixture（Linux） | 68ms | 91ms | 異なるfixture contextのため直接比較不可 |
| single-item success fixture（Windows） | — | 113ms | pre-change Windows値なし |

- A035の最適化後fixtureはLinux / Windowsとも1,000ms未満。ただし固定mock fixtureの範囲に限る。全シナリオや実サイトのSLAではない。
- Checkout document arrival後のqueue wait約1.5秒は別KPI。arrival時間へ加算しない。
- 404 retry固定待機予算は1,050msから350ms（理論差700ms）。実測E2E差771msとは別の指標。
- 注文送信・決済要求はmock E2Eで実行しない。

## セキュリティ・公開データ
- Main branch metadata: `protected=false`。PR必須化・required status checksは設定されていない。GitHub SettingsでOwnerが設定する必要がある。
- Current treeの`review-upload/`は`README.md`のみ（778 bytes）。34 raw exportsはPR #372で削除済み。
- Git branch/tag verificationとone-time workflow retirement（PR #376）は完了。これはGitHub internal PR refs、forks、clones、caches、過去のdownload済みartifactを含む完全消去の証明ではない。
- 過去のFull BackupにCheckout URL値が2件含まれていた。値は再掲しない。発行元での現在の有効性・失効は未確認であり、必要なら発行元で失効させる。
- GitHub Actions workflows: least-privilege permissions、checkout `persist-credentials: false`、SHA-pinned actionsを確認。Validateには`npm audit --audit-level=high`が含まれる。
- Manifest host permissionsは日本公式ショップとDiscord webhookに限定。Manifest permissionsは`storage`、`alarms`、`notifications`、`tabs`、`webNavigation`。
- Official Product JSON auditは通常main pushでは実行条件に合致せずskipとなる。これは実サイト監査の成功を意味しない。

## ドキュメント不整合と是正
1. READMEの実PC手順がv0.1.17表記 → v0.1.18へ更新。
2. READMEが1,000ms目標を全面未確認としていた → A035 mock fixtureのLinux 628ms / Windows 651msを記載し、実サイト未測定・全ケース保証なしを明記。
3. READMEの現在状態日付・audit linkを更新。
4. test-planのPlaywright 1.57.0表記 → package / lock / workflowに合わせ1.66.0へ更新。
5. docs indexの監査重複リンク・113-record current表現を修正。113-record資料は履歴として保持し、114-record CI runへ誘導。
6. roadmapの12/17 stale PR statusをcurrent main statusに置換。#378〜#382、#357、#257/#259、branch protection、review-upload cleanupを照合。
7. ai-handoff先頭をcurrent main v0.1.18へ更新。旧handoffは履歴として残す。
8. ai-progress-logへ監査結果を追記。既存履歴は書き換えない。

## 未完了・Owner action
- GitHub Settingsでmain branch protectionを有効化し、PR必須・Validate / Chromium E2E / Windows Chrome for Testing / CodeQLをrequiredにする。
- 旧Full Backup由来のCheckout URLが現在も有効なら、発行元で失効する（本監査ではアクセス・確認していない）。
- #357はZ085 child Variant IDの公式根拠が揃うまでDraft / purchase OFFを維持。
- 次の実サイト計測はユーザーが明示許可した発売監視窓のみ。1/2/3商品で複数sampleを取得し、detection→Checkout p50 / p95 / max / sample count、prefetch reuse、404 recovery、追加GET数、network / extension internalを分離する。
- Checkout arrival後のqueue / access challenge / hydration / UI readyを別KPIで測定し、正規の待機列やアクセス制御を迂回しない。

## 安全境界
- 最新の検知後Product JSON、商品identity / official Handle / exact registered Variant ID / product・variant available=trueを維持。
- Empty-Cart baseline、Cart Add uncertainty lock、Cart Add POST一回のみ、full Cart read-backと商品・数量・件数照合を維持。
- 不明なPOST結果は再送しない。成功・失敗・結果不明を区別する。
- 注文確定・決済・実購入を自動化しない。
- 実サイトへのアクセスはユーザーが明示的に許可した時間帯のみ。
