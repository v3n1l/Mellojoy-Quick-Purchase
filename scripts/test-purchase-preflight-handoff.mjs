import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../extension/purchase-preflight-handoff-utils.js", import.meta.url), "utf8");
const context = { console, Date, Set, Map, Object, Number, String, Array, Boolean, URL };
vm.runInNewContext(source, context);
const handoff = context.MellojoyPurchasePreflightHandoffUtils;

const slots = [
  { variantCode: "Z072-2", groupCode: "Z072" },
  { variantCode: "Z079-1", groupCode: "Z079" },
  { variantCode: "Z050-1", groupCode: "Z050" }
];
const targets = handoff.selectPriorityDetectionTargets([
  { code: "Z072-2", state: "available", url: "https://www.mellojoyjapan.com/products/butter" },
  { code: "Z072", state: "available", url: "https://www.mellojoyjapan.com/products/butter" },
  { code: "Z079-1", state: "sold-out", url: "https://www.mellojoyjapan.com/products/matcha" },
  { code: "Z099-1", state: "available", url: "https://www.mellojoyjapan.com/products/unselected" },
  { code: "Z079-1", state: "available", isProductPage: true, url: "https://www.mellojoyjapan.com/products/matcha" },
  { code: "Z079-1", state: "unknown", url: "https://www.mellojoyjapan.com/products/matcha" },
  { code: "Z050-1", state: "available", url: "https://www.mellojoyjapan.com/products/fruit" },
  { code: "Z050-2", state: "available", url: "https://www.mellojoyjapan.com/products/fruit-extra" }
], slots, raw => new URL(raw).pathname.split("/").pop());

assert.deepEqual(Array.from(targets, item => item.handle), ["butter", "matcha", "fruit"],
  "available or unknown selected priority targets are returned, duplicate Handles are deduped, and early requests stay capped at three");
assert.equal(handoff.isPriorityItem({ code: "Z072" }, slots), true);
assert.equal(handoff.isPriorityItem({ code: "Z099" }, slots), false);

assert.equal(handoff.shouldStartPostDetectionPreflight(null), true,
  "the first raw detection starts one post-detection Product JSON request");
assert.equal(handoff.shouldStartPostDetectionPreflight({
  state: "pending", requestStartedAt: 1000, controller: { signal: { aborted: false } }
}), false, "repeated 1-second observations reuse the same pending request");
assert.equal(handoff.shouldStartPostDetectionPreflight({
  state: "completed", requestStartedAt: 1000, controller: { signal: { aborted: false } },
  result: { ok: true, fetchedAt: 1200 }
}), false, "repeated observations do not restart even a completed speculative request");
assert.equal(handoff.shouldStartPostDetectionPreflight({
  state: "failed", requestStartedAt: 1000, controller: { signal: { aborted: false } },
  result: { ok: false, failedAt: 1200 }
}), false, "a failed speculative request is handed to the existing fallback path without retry storms");
assert.equal(handoff.shouldStartPostDetectionPreflight({
  state: "pending", requestStartedAt: 1000, controller: { signal: { aborted: true } }
}), true, "an aborted request may be restarted for a later detection");


const parseOfficialHandle = raw => {
  const url = new URL(String(raw));
  if (url.origin !== "https://www.mellojoyjapan.com") return "";
  const match = url.pathname.match(/^\/products\/([^/]+)\/?$/);
  return match?.[1] || "";
};
const transitionSession = {
  status: "adding-to-cart", mode: "batch", sessionId: "session-123", startedAt: 2000,
  tabId: 7, sourceUrl: "https://www.mellojoyjapan.com/",
  batchCandidates: [{ code: "A040", url: "https://www.mellojoyjapan.com/products/a040" }]
};
const transitionEntry = { productCode: "A040", handle: "a040" };
assert.equal(handoff.matchesBatchPurchaseSession(transitionSession, transitionEntry, parseOfficialHandle), true,
  "the matching batch session transition is allowed for the exact selected code and official Handle");
assert.equal(handoff.matchesBatchPurchaseSession({ ...transitionSession, status: "idle" }, transitionEntry, parseOfficialHandle), false,
  "only the adding-to-cart transition can bridge the handoff");
assert.equal(handoff.matchesBatchPurchaseSession({ ...transitionSession, mode: "single" }, transitionEntry, parseOfficialHandle), false,
  "single purchase sessions cannot authorize a batch prefetch");
assert.equal(handoff.matchesBatchPurchaseSession({ ...transitionSession, tabId: null }, transitionEntry, parseOfficialHandle), false,
  "missing tab ownership cannot authorize the transition");
assert.equal(handoff.matchesBatchPurchaseSession({ ...transitionSession, sourceUrl: "https://evil.example/" }, transitionEntry, parseOfficialHandle), false,
  "non-official session origin cannot authorize the transition");
assert.equal(handoff.matchesBatchPurchaseSession({
  ...transitionSession, batchCandidates: [{ code: "A040", url: "https://www.mellojoyjapan.com/products/other" }]
}, transitionEntry, parseOfficialHandle), false,
  "Handle mismatch cannot authorize the transition");
assert.equal(handoff.matchesBatchPurchaseSession({
  ...transitionSession, batchCandidates: [{ code: "A041", url: "https://www.mellojoyjapan.com/products/a040" }]
}, transitionEntry, parseOfficialHandle), false,
  "product code mismatch cannot authorize the transition");

const makeTransitionEntry = (code, handle, detectedAt = 1000, requestStartedAt = 1100) => ({
  purchasePreflight: true, productCode: code, handle, detectedAt,
  requestStartedAt, state: "pending",
  controller: { signal: { aborted: false } }
});
const transitionCandidates = [
  { code: "A040", url: "https://www.mellojoyjapan.com/products/a040", inventoryDetectedAt: 1000 },
  { code: "A042", url: "https://www.mellojoyjapan.com/products/a042", inventoryDetectedAt: 1000 },
  { code: "A043", url: "https://www.mellojoyjapan.com/products/a043", inventoryDetectedAt: 1000 }
];
const transitionEntries = new Map(transitionCandidates.map(item => [
  item.code.toLowerCase(), makeTransitionEntry(item.code, item.code.toLowerCase())
]));
const storageTransitionContext = {
  isOwner: true, enabled: true, origin: "https://www.mellojoyjapan.com",
  pathname: "/", now: 1200, freshnessWindowMs: 5000
};
for (const count of [1, 2, 3]) {
  const session = { ...transitionSession, batchCandidates: transitionCandidates.slice(0, count) };
  const entries = new Map(Array.from(transitionEntries).slice(0, count));
  const preserved = handoff.selectAuthorizedStorageTransitionPrefetches(
    entries, session, parseOfficialHandle, storageTransitionContext
  );
  assert.equal(preserved.size, count, `${count}-candidate storage-first transition preserves every exact fresh selected prefetch`);
  for (const [handle, entry] of preserved) {
    assert.equal(entry, entries.get(handle), "preservation keeps the original in-flight request without restarting it");
    assert.equal(entry.handoffRequested, undefined, "storage-first preservation does not claim the later message handoff");
  }
}

const storageFirstEntries = new Map([
  ["a040", makeTransitionEntry("A040", "a040")],
  ["unselected", makeTransitionEntry("Z099", "unselected")]
]);
const storageFirstSession = {
  ...transitionSession, batchCandidates: [transitionCandidates[0]]
};
const storageFirstPreserved = handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, storageFirstSession, parseOfficialHandle, storageTransitionContext
);
assert.deepEqual(Array.from(storageFirstPreserved.keys()), ["a040"],
  "storage-first order preserves only the exact selected code and Handle");
const messageFirstPreserved = new Map();
for (const candidate of storageFirstSession.batchCandidates) {
  const handle = parseOfficialHandle(candidate.url);
  const entry = storageFirstEntries.get(handle);
  if (entry && handoff.matchesBatchPurchaseSession(storageFirstSession, entry, parseOfficialHandle) &&
      handoff.canHandoff(entry, candidate.inventoryDetectedAt, storageTransitionContext.now,
        storageTransitionContext.freshnessWindowMs)) messageFirstPreserved.set(handle, entry);
}
assert.deepEqual(Array.from(messageFirstPreserved.keys()), Array.from(storageFirstPreserved.keys()),
  "message-first and storage-first ordering retain the same exact candidate prefetch set");


assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, transitionSession, parseOfficialHandle,
  { ...storageTransitionContext, isOwner: false }
).size, 0, "owner loss invalidates every transition prefetch");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, transitionSession, parseOfficialHandle,
  { ...storageTransitionContext, enabled: false }
).size, 0, "disabled monitoring cannot authorize a transition prefetch");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, transitionSession, parseOfficialHandle,
  { ...storageTransitionContext, origin: "https://evil.example" }
).size, 0, "non-official origin cannot authorize a transition prefetch");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, transitionSession, parseOfficialHandle,
  { ...storageTransitionContext, pathname: "/products/a040" }
).size, 0, "non-homepage navigation cannot authorize a transition prefetch");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, { ...transitionSession, sessionId: "" }, parseOfficialHandle, storageTransitionContext
).size, 0, "missing session identity cannot authorize a transition prefetch");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, { ...transitionSession, tabId: null }, parseOfficialHandle, storageTransitionContext
).size, 0, "missing tab ownership cannot authorize a transition prefetch");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, { ...transitionSession, startedAt: 0 }, parseOfficialHandle, storageTransitionContext
).size, 0, "invalid session start cannot authorize a transition prefetch");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  storageFirstEntries, { ...transitionSession, batchCandidates: [
    ...transitionCandidates,
    { code: "A044", url: "https://www.mellojoyjapan.com/products/a044", inventoryDetectedAt: 1000 }
  ] }, parseOfficialHandle, storageTransitionContext
).size, 0, "more than three candidates cannot authorize a transition prefetch");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  new Map([["a040", makeTransitionEntry("A040", "a040", 1000, 900)]]),
  { ...transitionSession, batchCandidates: [transitionCandidates[0]] },
  parseOfficialHandle, storageTransitionContext
).size, 0, "a request started before detection cannot be preserved");
assert.equal(handoff.selectAuthorizedStorageTransitionPrefetches(
  new Map([["a040", makeTransitionEntry("A040", "a040", 1000, 1100)]]),
  { ...transitionSession, batchCandidates: [transitionCandidates[0]] },
  parseOfficialHandle, { ...storageTransitionContext, now: 7000 }
).size, 0, "stale in-flight requests are not preserved");




const stoppedRetrySession = {
  status: "stopped", mode: "batch", sessionId: "session-retry", startedAt: 3000,
  tabId: 7, sourceUrl: "https://www.mellojoyjapan.com/",
  preflightRetryEligible: true, cartAddAttempted: false, preflightRetryCount: 1,
  preflightAttemptedCandidateCodes: ["A040", "A041"],
  batchCandidates: [{ code: "A040", url: "https://www.mellojoyjapan.com/products/a040" }]
};
assert.equal(handoff.canPrefetchForRetryableStoppedSession(
  stoppedRetrySession, { productCode: "Z095-1", handle: "z095-1" }), true,
  "a new priority code may prefetch while a safe stopped session awaits re-evaluation");
assert.equal(handoff.canPrefetchForRetryableStoppedSession(
  stoppedRetrySession, { productCode: "A040", handle: "a040" }), false,
  "previously attempted candidates cannot prefetch again");
assert.equal(handoff.canPrefetchForRetryableStoppedSession(
  { ...stoppedRetrySession, preflightRetryEligible: false },
  { productCode: "Z095-1", handle: "z095-1" }), false,
  "manual or non-retryable stops cannot prefetch");
assert.equal(handoff.canPrefetchForRetryableStoppedSession(
  { ...stoppedRetrySession, cartAddAttempted: true },
  { productCode: "Z095-1", handle: "z095-1" }), false,
  "any Cart Add attempt permanently disables late prefetch");
assert.equal(handoff.canPrefetchForRetryableStoppedSession(
  { ...stoppedRetrySession, preflightRetryCount: 2 },
  { productCode: "Z095-1", handle: "z095-1" }), false,
  "late prefetch obeys the bounded re-evaluation count");
assert.equal(handoff.canPrefetchForRetryableStoppedSession(
  { ...stoppedRetrySession, sourceUrl: "https://evil.example/" },
  { productCode: "Z095-1", handle: "z095-1" }), false,
  "non-official origin cannot authorize late prefetch");

const pending = {
  purchasePreflight: true,
  state: "pending",
  requestStartedAt: 1000,
  controller: { signal: { aborted: false } }
};
assert.equal(handoff.canHandoff(pending, 900, 1200, 5000), true,
  "post-detection in-flight request can be handed off");
assert.equal(handoff.canHandoff(pending, 1100, 1200, 5000), false,
  "request started before detection cannot be handed off");
assert.equal(handoff.canHandoff(pending, 900, 7000, 5000), false,
  "stale in-flight request cannot be handed off");
assert.equal(handoff.canHandoff({
  ...pending, controller: { signal: { aborted: true } }
}, 900, 1200, 5000), false, "aborted request cannot be handed off");

const completed = {
  purchasePreflight: true,
  state: "completed",
  requestStartedAt: 1000,
  controller: { signal: { aborted: false } },
  result: { ok: true, requestStartedAt: 1000, fetchedAt: 1400, product: { id: 1 } }
};
assert.equal(handoff.canHandoff(completed, 900, 1500, 5000), true);
assert.equal(handoff.canUseCompletedResult(completed, 900, 1500, 5000), true);
assert.equal(handoff.canHandoff(completed, 1450, 1500, 5000), false,
  "fetch completed before the candidate's detection timestamp cannot authorize it");
assert.equal(handoff.canHandoff(completed, 900, 7000, 5000), true,
  "successful post-detection result remains reusable after the former 5-second expiry");
assert.equal(handoff.canUseCompletedResult(completed, 900, 7000, 5000), true,
  "completed-result eligibility uses the same post-detection timestamp guard");

const failed404 = {
  purchasePreflight: true,
  state: "failed",
  requestStartedAt: 1000,
  controller: { signal: { aborted: false } },
  result: {
    ok: false, failedAt: 1400,
    error: Object.assign(new Error("not found"), { httpStatus: 404 })
  }
};
assert.equal(handoff.canHandoff(failed404, 900, 1500, 5000), true,
  "fresh 404 can be handed to HTML fallback without repeating the Product JSON GET");
const abortedFailure = {
  ...failed404,
  result: { ok: false, failedAt: 1400, error: Object.assign(new Error("aborted"), { name: "AbortError" }) }
};
assert.equal(handoff.canHandoff(abortedFailure, 900, 1500, 5000), false);
assert.equal(handoff.canHandoff(failed404, 900, 7000, 5000), false,
  "stale failed results retain the 5-second fallback bound");


const batchPreflightSource = fs.readFileSync(new URL("../extension/batch-purchase-preflight-utils.js", import.meta.url), "utf8");
const successfulPrefetch = {
  ok: true,
  requestStartedAt: 1000,
  fetchedAt: 1400,
  product: { handle: "a040", variants: [{ id: 123, available: true }] }
};
assert.equal(typeof handoff.isPostDetectionSuccessUsable, "function",
  "post-detection successful JSON reuse has an explicit timestamp guard");
assert.equal(handoff.isPostDetectionSuccessUsable(successfulPrefetch, 900, 7000), true,
  "a successful Product JSON fetched after detection remains reusable after the former 5-second expiry");
assert.equal(handoff.isPostDetectionSuccessUsable(successfulPrefetch, 1450, 7000), false,
  "a successful Product JSON fetched before inventory detection is never reusable");
assert.equal(handoff.isPostDetectionSuccessUsable({ ...successfulPrefetch, fetchedAt: 7001 }, 900, 7000), false,
  "a future-dated Product JSON result is never reusable");
assert.equal(handoff.isPostDetectionSuccessUsable({ ...successfulPrefetch, requestStartedAt: 800 }, 900, 7000), false,
  "a request started before detection is never reusable even if its response is later");
assert.equal(handoff.isPostDetectionSuccessUsable({ ...successfulPrefetch, requestStartedAt: 1500 }, 900, 7000), false,
  "a response cannot predate its own request start timestamp");
assert.ok(batchPreflightSource.includes("MellojoyPurchasePreflightHandoffUtils.isPostDetectionSuccessUsable"),
  "batch purchase preflight must use the tested success-result guard");
assert.ok(/failureFresh[\s\S]*now - failedAt <= INVENTORY_FRESHNESS_WINDOW_MS/.test(batchPreflightSource),
  "failed prefetch results retain the bounded fallback freshness window");

console.log("Post-detection Product JSON handoff guards: PASS");
