import assert from "node:assert/strict";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync("extension/catalog.json", "utf8"));
const parent = catalog.find(item => item.code === "Z085");
const milkSalt = catalog.find(item => item.code === "Z085-1");
const caramel = catalog.find(item => item.code === "Z085-2");
const handle = "mellojoy-もちもちもち-プリンクリームわん-z085-開封後のキャンセルができません-12歳以上対象";
const officialUrl = "https://www.mellojoyjapan.com/products/mellojoy-%E3%82%82%E3%81%A1%E3%82%82%E3%81%A1%E3%82%82%E3%81%A1-%E3%83%97%E3%83%AA%E3%83%B3%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%A0%E3%82%8F%E3%82%93-z085-%E9%96%8B%E5%B0%81%E5%BE%8C%E3%81%AE%E3%82%AD%E3%83%A3%E3%83%B3%E3%82%BB%E3%83%AB%E3%81%8C%E3%81%A7%E3%81%8D%E3%81%BE%E3%81%9B%E3%82%93-12%E6%AD%B3%E4%BB%A5%E4%B8%8A%E5%AF%BE%E8%B1%A1";
const officialTitle = "Mellojoy - もちもちもち - プリンクリームわん【Z085】【 開封後のキャンセルができません】";

assert.ok(parent && milkSalt && caramel, "Z085 parent and both children must exist");
assert.equal(catalog.filter(item => item.code === "Z085" || item.code === "Z085-1" || item.code === "Z085-2").length, 3);
assert.equal(parent.productUrl, officialUrl);
assert.equal(parent.officialTitle, officialTitle);
assert.equal(parent.variantId, undefined, "parent record must not take a child Variant ID");
assert.equal(decodeURIComponent(new URL(parent.productUrl).pathname.split("/").pop()), handle);
for (const item of [parent, milkSalt, caramel]) {
  assert.equal(item.enabledForPurchase, false, item.code + " must remain purchase-disabled");
  assert.equal(item.status, "確認済み");
  assert.equal(item.productUrl, officialUrl);
  assert.equal(item.officialTitle, officialTitle);
  assert.equal(item.imageUrl, undefined, "do not add an image based on a shared parent snapshot");
  assert.equal(item.manualImageUrl, undefined, "do not overwrite or invent a manual image");
  assert.equal(item.autoImageUrl, undefined, "do not overwrite or invent an auto image");
}
assert.equal(milkSalt.parentCode, "Z085");
assert.equal(milkSalt.variantId, 51398893568240);
assert.equal(milkSalt.variantName, "【Z085-1】もちもちもち- プリンクリームわん ミルクソルト");
assert.equal(caramel.parentCode, "Z085");
assert.equal(caramel.variantId, 51398893601008);
assert.equal(caramel.variantName, "【Z085-2】もちもちもち- プリンクリームわん キャラメルオリジナル");
assert.equal(catalog.filter(item => item.enabledForPurchase === true).length, 0, "all catalog purchase flags must remain OFF");

console.log("Z085 official catalog identity tests passed");
