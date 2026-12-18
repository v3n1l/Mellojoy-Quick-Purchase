(() => {
  // Keep this gate limited to detection and pre-Checkout actions. Checkout queue/readiness
  // continues through checkout-progress.js and Background navigation listeners independently;
  // adding post-arrival states here would keep DOM scans active beyond the 12:10 monitoring cutoff.
  const PURCHASE_IN_PROGRESS = new Set([
    "opening-product", "adding-to-cart", "checking-cart", "checkout-opening"
  ]);

  function isWithinMonitoringWindow(state, clock) {
    return Boolean(state?.enabled &&
      clock >= (state.monitorStart || "11:55") &&
      clock < "12:10:00");
  }

  const CHECKOUT_RESULT_MONITORING = new Set([
    "checkout-arrived", "queue-waiting", "queue-passed", "checkout-ready"
  ]);
  function isDiscoveryActive(state, clock) {
    return isWithinMonitoringWindow(state, clock);
  }
  function isPurchaseInProgress(session) {
    return PURCHASE_IN_PROGRESS.has(session?.status || "idle");
  }
  function isCheckoutResultMonitoringActive(session) {
    return CHECKOUT_RESULT_MONITORING.has(session?.status || "idle");
  }
  // Post-Checkout states are intentionally excluded from the discovery/DOM-poll aggregate.
  function isMonitoringActive(state, clock) {
    return isDiscoveryActive(state, clock) || isPurchaseInProgress(state?.purchaseSession);
  }

  function isMonitorablePage(pathname, sessionStatus) {
    return pathname === "/" ||
      (/^\/products\//.test(pathname) && sessionStatus === "opening-product");
  }

  function createMonitorControl(options = {}) {
    let state = { ...(options.initialState || {}) };
    const setTimeoutFn = options.setTimeoutFn || setTimeout;
    const clearTimeoutFn = options.clearTimeoutFn || clearTimeout;
    const nowFn = typeof options.now === "function" ? options.now : () => Date.now();
    const intervalMs = Number(options.intervalMs) > 0 ? Number(options.intervalMs) : 1000;
    let owner = false;
    let timerId = null;
    let pollingGeneration = 0;
    let isPolling = false;
    let tick = typeof options.onTick === "function" ? options.onTick : () => {};

    function scheduleNext(generation, delayMs) {
      if (generation !== pollingGeneration || timerId !== null) return;
      timerId = setTimeoutFn(() => {
        timerId = null;
        if (generation !== pollingGeneration) return;
        if (!owner) {
          scheduleNext(generation, intervalMs);
          return;
        }
        const tickStartedAt = nowFn();
        let result;
        try { result = tick(); }
        catch { result = null; }
        Promise.resolve(result).catch(() => {}).finally(() => {
          if (generation !== pollingGeneration) return;
          const elapsedMs = Math.max(0, nowFn() - tickStartedAt);
          // Keep a one-second start-to-start target without adding a full second
          // after slow network work. No second tick is scheduled while this one is active.
          scheduleNext(generation, Math.max(0, intervalMs - elapsedMs));
        });
      }, Math.max(0, Number(delayMs) || 0));
    }

    return Object.freeze({
      getState() { return state; },
      replaceState(patch) {
        if (patch && typeof patch === "object") state = { ...state, ...patch };
        return state;
      },
      updateState(patch) {
        if (patch && typeof patch === "object") Object.assign(state, patch);
        return state;
      },
      setOwner(value) { owner = value === true; return owner; },
      isOwner() { return owner; },
      setTick(callback) { tick = typeof callback === "function" ? callback : () => {}; },
      startPolling(callback) {
        if (isPolling) return false;
        isPolling = true;
        if (typeof callback === "function") tick = callback;
        pollingGeneration += 1;
        scheduleNext(pollingGeneration, intervalMs);
        return true;
      },
      stopPolling() {
        if (!isPolling) return false;
        isPolling = false;
        pollingGeneration += 1;
        if (timerId !== null) clearTimeoutFn(timerId);
        timerId = null;
        return true;
      },
      isPolling() { return timerId !== null; }
    });
  }

  globalThis.MellojoyMonitorControlUtils = Object.freeze({
    createMonitorControl,
    isWithinMonitoringWindow,
    isDiscoveryActive,
    isPurchaseInProgress,
    isCheckoutResultMonitoringActive,
    isMonitoringActive,
    isMonitorablePage
  });
})();
