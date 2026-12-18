# Catalog identity-field coverage — 2026-12-18

## Scope and source

- Source: canonical `extension/catalog.json` (blob `7e2ed3ca64303d4f3e5a19964eec8abc280696d9`).
- This is a static field-presence audit of the committed catalog only.
- No live Mellojoy request, Product JSON request, inventory check, Cart, Checkout, order, or payment request was made.
- Field presence does not prove that the value is current or independently revalidated against today's Product JSON.

## Counts

| Measure | Count |
|---|---:|
| Catalog records | 114 |
| Parent series records | 11 |
| Purchasable leaf candidates | 103 |
| Candidates with official product URL recorded | 35 |
| Candidates with Variant ID recorded | 39 |
| Candidates with official title recorded | 35 |
| Candidates with all three identity fields | 35 |
| Candidates with only partial identity fields | 4 |
| Candidates missing all three identity fields | 64 |
| Candidates whose parent record is absent | 13 |
| Candidates with purchase enabled | 0 |

The four partial records have only a Variant ID among these three fields: A035, Z048-10, Z072-2, and Z072-15.

## Missing-all-three records

A018, A021, A026, A029, A030, A033, A034, Z002-1, Z019-2, Z024-4, Z024-5, Z024-6, Z028-4, Z038, Z049, Z050-2, Z050-3, Z050-4, Z050-5, Z050-6, Z050-7, Z053-1, Z056-2, Z058-1, Z058-2, Z058-3, Z058-4, Z059-2, Z060-1, Z062, Z063-2, Z063-4, Z065, Z066-4, Z068-4, Z069, Z071-6, Z071-7, Z071-8, Z071-9, Z072-8, Z074-1, Z074-2, Z074-3, Z074-4, Z074-5, Z074-6, Z074-7, Z074-8, Z074-9, Z074-10, Z074-11, Z076-2, Z080-1, Z080-2, Z080-3, Z080-4, Z081, Z084-1, Z090-1, Z091-1, Z091-2, Z091-3, Z092-1.

## Missing parent records

The 13 child records are Z078-1 through Z078-3, Z080-1 through Z080-4, Z084-1, Z087-1 and Z087-2, Z089-1 and Z089-2, and Z092-1. Their `parentCode` values remain recorded; missing parent records must not be fabricated.

## Handling rules

1. Do not infer a Variant ID from a URL query, product title, neighboring SKU, or another series member.
2. Do not infer that a product is unpublished, deleted, or sold out from a missing catalog field or incomplete Product JSON collection.
3. Only add or change official title, Handle, product URL, or Variant ID when the official Product JSON or an independently verified official product page establishes the exact relationship.
4. Keep all purchase flags OFF until the user explicitly selects an item and the normal fresh-JSON purchase gates pass.
5. The P1-C runtime report now preserves unresolved codes and groups them by official Product JSON matching reason. The next explicitly authorized release-window collection can then distinguish missing/ambiguous identity from missing catalog metadata without weakening purchase checks.
