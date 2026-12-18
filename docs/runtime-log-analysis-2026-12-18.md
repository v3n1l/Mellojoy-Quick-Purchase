# 2026-12-18 Chrome実機ログ分析 — v0.1.18

## 監査範囲
- 2026-12-18 11:55:01〜12:01:46 JST。Performance JSON 998 records、Full Backup、Product JSON snapshots、CSV、HARを照合。
- raw URL / query / token / cookie / account dataは本資料に含めない。追加の実サイトアクセスは行っていない。

## 結論
直接の停止原因は既存カートが空ではなかったこと。empty-Cart gateが正常に働き、Cart Add POSTは0回。別問題としてA042 / A040の検知後Product JSON先行取得がAbortErrorとなり、prefetch hit / handoffは0件。

## 1. 直接の停止原因 — empty Cart
- 12:00:09.599頃、purchase-flowは既存カートを検出しstatus=stopped。Cart baselineは約629.9ms。
- batchCount 0、Cart Add request / POST 0回、Cart Add response items 0。Product JSON total / Variant validation / Cart read-back / Checkout navigationはこのsessionでは未実行。
- HARのCart URL 302→Checkout document 200は既存Cart URLからのnavigationであり、今回の拡張機能による購入成功・Checkout到達とは扱わない。
- HARのprivate_access_tokens 401は1件あるが、今回の停止との因果関係は未確認。アクセス制御を迂回しない。
判定: これはバグではなく正しい安全停止。empty-Cart gateを緩和せず、発売前のCart確認UI / 警告を追加する。

## 2. 検知結果
- 11:55にZ095-2 / Z095-1 / D002 / Z094 / B002 / Z085を検知したが、当時のpriority slots Z078-3 / A042 / A040とは一致せずno-selected-product-match。
- 12:00:07.955頃にA042、12:00:08.770頃にA040を検知。検知全体が停止していたわけではない。

## 3. P0-G候補 — session transition中のprefetch abort
| 商品 | 検知時刻 | AbortErrorまで | HTTP |
|---|---:|---:|---|
| A042 | 12:00:07.955頃 | 921ms | statusなし |
| A040 | 12:00:08.770頃 | 約724ms | statusなし |
- prefetch hit 0 / handoff 0 / fallback 0 / overlap 0ms。HTTP 404等のサーバー応答失敗ではない。
- content.jsのstorage.onChangedはpurchaseSession変更時、purchaseBusy=falseならinvalidateMonitorRequests()を呼ぶ。Backgroundはadding-to-cartを保存した後にSTART_BATCH_PURCHASEを送るため、Storage eventがmessage handlerより先に処理されるとhandoff確立前にrequestがabortされ得る。
- このソース経路は実測AbortErrorと整合する強い仮説。ただしログにStorage event / message event順序は直接記録されていないため、deterministic mock testで確定する。
- 修正はadding-to-cart transitionだけを限定許可し、同一owner / tab / sessionId / startedAt / selected code / exact official Handle / freshnessを完全照合する。message不達、owner loss、cancel、mismatch、期限切れは必ずabort。generation guardを単純に外さない。
- 必須テスト: Storage event先行 / message先行、responseが境界前後に到着、wrong session/tab/handle、owner loss、manual cancel、1/2/3候補。handoff成功と不正abortの両方を検証。

## 4. HTML poll実測
| 指標 | Homepage | Collection |
|---|---:|---:|
| requests | 219 | 207 |
| HTTP | 全件200 | 全件200 |
| fetch p50 / p95 | 955 / 1,012ms | 977 / 1,056ms |
| parse p50 / p95 | 4 / 7ms | 5 / 7ms |
| start-to-start gap p50 / p95 | 1,760 / 2,159ms | 1,934 / 2,124ms |
| decoded body合計 | 59.16 MiB | 105.43 MiB |
- 合計decoded bodyは約164.59MiB。展開後body量でありwire転送量ではない。Brotli圧縮あり。
- 各pageのstart-to-startは中央値約1.8〜1.9秒で、1秒/page目標未達。fetch自体が約1秒なので、fetch完了後固定wait / scheduler起点を監査する。
- overlapを増やさず、1秒を超えるrequestはskip/coalesceする方式を検証する。
- ETag / Last-Modifiedなし、validator header 0、304 response 0。今回のHTML responseではETag/304最適化の実利用根拠なし。
- responseBytesはdecoded-body。Content-Length header値は取れておらずwire bytesと混同しない。

## 5. detection dispatch
- merged-detection 501件 / 338.8秒（約1.48件/秒）。duplicateSuppressedCountは501件すべて0。
- Background処理 p50 / p95 / max 14 / 35 / 101ms。message round-trip 15 / 39 / 104ms。
- unchanged snapshotの再dispatchか、正当なsource pair変化かは未確定。volatile timestamp等を除いたfingerprintを調査し、変化のないmessage / storage / logだけを抑制する。

## 6. Product JSON collection
- snapshot 6 products / 6 versions。collection state=partial、complete=false。
- catalog candidate 103件、completed 5、unresolved 98。stop reasonはcatalog-exhausted-with-unresolved-identities。
- complete扱いしない。identity不足を在庫なし・不存在と誤分類せず、公式Handle / Product ID / Variant IDの根拠があるものだけ登録する。

## 7. HAR / lifecycleの解釈
- 12:00:41頃のpagehide / freezeとowner=falseはpurchase-flowのempty-Cart停止より後であり、直接原因ではない。
- HAR 287 entries: HTTP 200=268、202=1、204=16、302=1、401=1。既存Cart→Checkout navigationであり、extension Cart Addを示さない。
- HAR / Full Backupにsessionを含むCart / Checkout URLがあった。raw HAR / Full Backup / performance JSON / CSV / snapshotsをpublic repoに保存しない。

## 8. 統合改善項目
### P0-G — session transition / prefetch abort race
- storage.onChangedとSTART_BATCH_PURCHASEの順序を再現し、exact-session handoffを維持。Validate / Chromium E2E / Windows E2E成功を完了条件とする。
### P0-H — empty-Cartの発売前可視化
- 発売前にCart状態を確認・警告。購入直前の最終empty-Cart gateは必ず維持。
### P1-A — poll cadence
- fetch時間 / scheduler wait / start-to-start / overlap / skipを分離。overlapなしで1秒目標に近づける。
### P1-B — duplicate dispatch
- 501 events / 338.8s / suppressed 0をfixture化。unchanged payloadだけ抑制し、新規商品や状態変化は即時通知。
### P1-C — collection partial
- partial / complete / unresolvedをUI・report・exportで明確化。unresolvedが残る場合collection-completeにしない。
### P2-A — telemetry privacy
- abort reason / generation / handoff timestamps / Cart baselineを匿名相関IDで追跡。URL query / token / cookie / Authorization / customer dataは記録禁止。

## 安全境界
- 最新の検知後Product JSON、商品identity / Handle / exact Variant ID / selected Variant available=trueを維持。
- empty-Cart baseline、Cart Add uncertainty lock、Cart Add POST一回、full Cart read-backを維持。不明POSTは再送しない。
- 正規の待機列・アクセス制御を迂回しない。注文確定・決済は自動化しない。実サイトアクセスはユーザー明示許可時間のみ。