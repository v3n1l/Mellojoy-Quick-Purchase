# Catalog identity-field coverage — 2026-12-18

## Scope and source

- Source: canonical `extension/catalog.json` (blob `77ef2dce06376e9af1272e5012f5852caa40a4f7`).
- This is a static field-presence audit of the committed catalog only.
- No live Mellojoy request, Product JSON request, inventory check, Cart, Checkout, order, or payment request was made.
- Field presence does not prove that the value is current or independently revalidated against today's Product JSON.

## Counts

| Measure | Count |
|---|---:|
| Catalog records | 123 |
| Parent series records | 12 |
| Purchasable leaf candidates | 111 |
| Candidates with official product URL recorded | 43 |
| Candidates with Variant ID recorded | 47 |
| Candidates with official title recorded | 43 |
| Candidates with all three identity fields | 43 |
| Candidates with only partial identity fields | 4 |
| Candidates missing all three identity fields | 64 |
| Candidates whose parent record is absent | 11 |
| Candidates with purchase enabled | 0 |

The four partial records have only a Variant ID among these three fields: A035, Z048-10, Z072-2, and Z072-15. Eight candidates were newly completed from the saved official Product JSON snapshot exported at `2026-12-15T03:08:41.697Z`: Z001-10/12/13/14/15, Z072-9, and Z085-1/2.

## Missing-all-three records

A018, A021, A026, A029, A030, A033, A034, Z002-1, Z019-2, Z024-4, Z024-5, Z024-6, Z028-4, Z038, Z049, Z050-2, Z050-3, Z050-4, Z050-5, Z050-6, Z050-7, Z053-1, Z056-2, Z058-1, Z058-2, Z058-3, Z058-4, Z059-2, Z060-1, Z062, Z063-2, Z063-4, Z065, Z066-4, Z068-4, Z069, Z071-6, Z071-7, Z071-8, Z071-9, Z072-8, Z074-1, Z074-2, Z074-3, Z074-4, Z074-5, Z074-6, Z074-7, Z074-8, Z074-9, Z074-10, Z074-11, Z076-2, Z080-1, Z080-2, Z080-3, Z080-4, Z081, Z084-1, Z090-1, Z091-1, Z091-2, Z091-3, Z092-1.

## Missing parent records

The 11 child records are Z078-1 through Z078-3, Z080-1 through Z080-4, Z084-1, Z087-1 and Z087-2, Z089-1 and Z089-2, and Z092-1. Z085-1 and Z085-2 now have their parent record. Their `parentCode` values remain recorded; missing parent records must not be fabricated.

## Additional saved official Product JSON evidence — Z001, Z072-9 and Z085

- Snapshot: `mellojoy-product-json-snapshots-2026-12-15.json`, exportedAt `2026-12-15T03:08:41.697Z` (saved evidence; no live request in this audit).
- The snapshot contains 11 Product JSON records. The new catalog mappings are five Z001 child variants, Z072-9, and the Z085 parent plus two children. Other existing matches (Z095-1/2, D002, Z089-1/2, A036, Z078-1/2/3, Z087-1/2, A041) were already present and were left unchanged, including their statuses. A041 remains protected.
- A029, A033, Z072-8, Z080, Z084, and Z092 were not present as official product entries in this particular snapshot; their unresolved fields/codes were not inferred or filled.
- Z001 large-size mousse Product ID: `10424863719664`.
- Z001 Handle: `mellojoy-ムースクリーム-ラージサイズlメロジョイスフレ-z001-開封後のキャンセルができません-12歳以上対象`.
- Z001 official product title: `Mellojoy - ムースクリーム——ラージサイズ(L)メロジョイスフレ【Z001】【 開封後のキャンセルができません】`.
- Z001-10 Variant: `51268935155952` — `【Z001-10】贅沢スフレ-ムースクリーム`.
- Z001-12 Variant: `51332797595888` — `【Z001-12】チョコレート-ムースクリーム`.
- Z001-13 Variant: `51268935188720` — `【Z001-13】いちごスフレ-ムースクリーム`.
- Z001-14 Variant: `51268935221488` — `【Z001-14】タロ芋-ムースクリーム`.
- Z001-15 Variant: `51332796514544` — `【Z001-15】抹茶スフレ-ムースクリーム`.
- Source URL carried `?variant=51332797595888`; catalog stores the shared canonical product URL without the selection query. The unlabelled shipping Variant ID `51268920148208` and missing code Z001-11 are not assigned.
- Z072-9 Product ID: `10299658567920`.
- Z072-9 Handle: `mellojoy-クリーミークリーム-ミディアムサイズ中号メロジョイシーソルトスフレ-z072-9-ブラインドボックスのおもちゃ-12歳以上対象`.
- Z072-9 official product title: `Mellojoy - クリーミークリーム——ミディアムサイズ(中号)メロジョイシーソルトスフレ【Z072-9】【開封後のキャンセルができません】`.
- Z072-9 sole Variant: `50481458151664` — `1 * ボックス`.
- Z072-9 texture/parent mapping: `クリーミークリーム` / `Z072`, supported by official title and the existing parent series.
- Z072-9 official product URL: https://www.mellojoyjapan.com/products/mellojoy-%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%9F%E3%83%BC%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%A0-%E3%83%9F%E3%83%87%E3%82%A3%E3%82%A2%E3%83%A0%E3%82%B5%E3%82%A4%E3%82%BA%E4%B8%AD%E5%8F%B7%E3%83%A1%E3%83%AD%E3%82%B8%E3%83%A7%E3%82%A4%E3%82%B7%E3%83%BC%E3%82%BD%E3%83%AB%E3%83%88%E3%82%B9%E3%83%95%E3%83%AC-z072-9-%E3%83%96%E3%83%A9%E3%82%A4%E3%83%B3%E3%83%89%E3%83%9C%E3%83%83%E3%82%AF%E3%82%B9%E3%81%AE%E3%81%8A%E3%82%82%E3%81%A1%E3%82%83-12%E6%AD%B3%E4%BB%A5%E4%B8%8A%E5%AF%BE%E8%B1%A1
- Z085 Product ID: `10446404911344`.
- Handle: `mellojoy-もちもちもち-プリンクリームわん-z085-開封後のキャンセルができません-12歳以上対象`.
- Official product title: `Mellojoy - もちもちもち - プリンクリームわん【Z085】【 開封後のキャンセルができません】`.
- Z085-1 Variant: `51398893568240` — `【Z085-1】もちもちもち- プリンクリームわん ミルクソルト`.
- Z085-2 Variant: `51398893601008` — `【Z085-2】もちもちもち- プリンクリームわん キャラメルオリジナル`.
- Both child candidates share the parent product URL. The snapshot's historical availability values are not treated as current inventory.
- The canonical catalog adds the parent and two child records, with all three purchase flags OFF. No existing image or local purchase setting was changed; no image was added.

## Handling rules

1. Do not infer a Variant ID from a URL query, product title, neighboring SKU, or another series member.
2. Do not infer that a product is unpublished, deleted, or sold out from a missing catalog field or incomplete Product JSON collection.
3. Only add or change official title, Handle, product URL, or Variant ID when the official Product JSON or an independently verified official product page establishes the exact relationship.
4. Keep all purchase flags OFF until the user explicitly selects an item and the normal fresh-JSON purchase gates pass.
5. The P1-C runtime report now preserves unresolved codes and groups them by official Product JSON matching reason. The next explicitly authorized release-window collection can then distinguish missing/ambiguous identity from missing catalog metadata without weakening purchase checks.
