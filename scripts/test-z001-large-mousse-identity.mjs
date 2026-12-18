import assert from "node:assert/strict";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync("extension/catalog.json", "utf8"));
const parent = catalog.find(item => item.code === "Z001");
const handle = "mellojoy-ムースクリーム-ラージサイズlメロジョイスフレ-z001-開封後のキャンセルができません-12歳以上対象";
const productUrl = "https://www.mellojoyjapan.com/products/mellojoy-%E3%83%A0%E3%83%BC%E3%82%B9%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%A0-%E3%83%A9%E3%83%BC%E3%82%B8%E3%82%B5%E3%82%A4%E3%82%BAl%E3%83%A1%E3%83%AD%E3%82%B8%E3%83%A7%E3%82%A4%E3%82%B9%E3%83%95%E3%83%AC-z001-%E9%96%8B%E5%B0%81%E5%BE%8C%E3%81%AE%E3%82%AD%E3%83%A3%E3%83%B3%E3%82%BB%E3%83%AB%E3%81%8C%E3%81%A7%E3%81%8D%E3%81%BE%E3%81%9B%E3%82%93-12%E6%AD%B3%E4%BB%A5%E4%B8%8A%E5%AF%BE%E8%B1%A1";
const officialTitle = "Mellojoy - ムースクリーム——ラージサイズ(L)メロジョイスフレ【Z001】【 開封後のキャンセルができません】";
const expected = [
  { code: "Z001-10", name: "贅沢スフレ", variantName: "【Z001-10】贅沢スフレ-ムースクリーム", variantId: 51268935155952 },
  { code: "Z001-12", name: "贅沢スフレ チョコレート", variantName: "【Z001-12】チョコレート-ムースクリーム", variantId: 51332797595888 },
  { code: "Z001-13", name: "贅沢スフレ いちご", variantName: "【Z001-13】いちごスフレ-ムースクリーム", variantId: 51268935188720 },
  { code: "Z001-14", name: "贅沢スフレ タロいも", variantName: "【Z001-14】タロ芋-ムースクリーム", variantId: 51268935221488 },
  { code: "Z001-15", name: "贅沢スフレ 抹茶", variantName: "【Z001-15】抹茶スフレ-ムースクリーム", variantId: 51332796514544 }
];
assert.ok(parent, "Z001 parent must remain");
assert.equal(parent.imageUrl, "https://www.mellojoyjapan.com/cdn/shop/files/20260505180943_615_45.jpg?v=1777976376&width=500",
  "existing Z001 parent image must not be overwritten");
assert.equal(parent.autoImageUrl, "https://www.mellojoyjapan.com/cdn/shop/files/20260505180943_615_45.jpg?v=1777976376&width=1200",
  "existing Z001 auto image must not be overwritten");
for (const expectedItem of expected) {
  const item = catalog.find(entry => entry.code === expectedItem.code);
  assert.ok(item, expectedItem.code + " must exist");
  assert.equal(item.name, expectedItem.name);
  assert.equal(item.parentCode, "Z001");
  assert.equal(item.texture, "ムースクリーム");
  assert.equal(item.status, "確認済み");
  assert.equal(item.enabledForPurchase, false);
  assert.equal(item.variantName, expectedItem.variantName);
  assert.equal(item.variantId, expectedItem.variantId);
  assert.equal(item.productUrl, productUrl);
  assert.equal(item.officialTitle, officialTitle);
  assert.equal(item.imageUrl, undefined, "do not invent or copy a parent image onto a new child");
  assert.equal(item.manualImageUrl, undefined);
  assert.equal(item.autoImageUrl, undefined);
}
assert.equal(decodeURIComponent(new URL(productUrl).pathname.split("/").pop()), handle);
assert.equal(catalog.some(item => item.code === "Z001-11"), false, "do not invent missing Z001-11");
assert.equal(catalog.some(item => item.variantId === 51268920148208), false,
  "do not assign the unlabelled shipping Variant to any product code");
assert.equal(catalog.filter(item => item.enabledForPurchase === true).length, 0);
console.log("Z001 large-size mousse official identity tests passed");
