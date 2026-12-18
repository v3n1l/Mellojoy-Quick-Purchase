import assert from "node:assert/strict";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync("extension/catalog.json", "utf8"));
const item = catalog.find(entry => entry.code === "Z072-9");
const officialUrl = "https://www.mellojoyjapan.com/products/mellojoy-%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%9F%E3%83%BC%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%A0-%E3%83%9F%E3%83%87%E3%82%A3%E3%82%A2%E3%83%A0%E3%82%B5%E3%82%A4%E3%82%BA%E4%B8%AD%E5%8F%B7%E3%83%A1%E3%83%AD%E3%82%B8%E3%83%A7%E3%82%A4%E3%82%B7%E3%83%BC%E3%82%BD%E3%83%AB%E3%83%88%E3%82%B9%E3%83%95%E3%83%AC-z072-9-%E3%83%96%E3%83%A9%E3%82%A4%E3%83%B3%E3%83%89%E3%83%9C%E3%83%83%E3%82%AF%E3%82%B9%E3%81%AE%E3%81%8A%E3%82%82%E3%81%A1%E3%82%83-12%E6%AD%B3%E4%BB%A5%E4%B8%8A%E5%AF%BE%E8%B1%A1";
const officialTitle = "Mellojoy - クリーミークリーム——ミディアムサイズ(中号)メロジョイシーソルトスフレ【Z072-9】【開封後のキャンセルができません】";
const handle = "mellojoy-クリーミークリーム-ミディアムサイズ中号メロジョイシーソルトスフレ-z072-9-ブラインドボックスのおもちゃ-12歳以上対象";

assert.ok(item, "Z072-9 must exist as an independently registered catalog candidate");
assert.equal(item.name, "メロジョイシーソルトスフレ");
assert.equal(item.parentCode, "Z072");
assert.equal(item.texture, "クリーミークリーム");
assert.equal(item.status, "確認済み");
assert.equal(item.enabledForPurchase, false);
assert.equal(item.productUrl, officialUrl);
assert.equal(item.officialTitle, officialTitle);
assert.equal(item.variantId, 50481458151664);
assert.equal(item.variantName, "1 * ボックス");
assert.equal(decodeURIComponent(new URL(item.productUrl).pathname.split("/").pop()), handle);
assert.equal(item.imageUrl, undefined, "do not add an image from the shared product snapshot");
assert.equal(item.manualImageUrl, undefined);
assert.equal(item.autoImageUrl, undefined);
assert.equal(catalog.some(entry => entry.code === "Z072-8" && entry.variantId === item.variantId), false,
  "Z072-9 Variant ID must never be assigned to Z072-8");
assert.equal(catalog.filter(entry => entry.enabledForPurchase === true).length, 0);

console.log("Z072-9 official catalog identity tests passed");
