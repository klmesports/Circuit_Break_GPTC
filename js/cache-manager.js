/**
 * CIRCUIT BREAK: GPTC PUNALUR - Chrome Cache & Resource Manager
 * Supports first-time download, storage inspection, update check, and Delete/Reinstall.
 */

const CacheManager = {
  async registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return false;
    try {
      await navigator.serviceWorker.register("./sw.js");
      return true;
    } catch (e) {
      return false;
    }
  },

  async checkResourcesStatus() {
    const savedVer = localStorage.getItem("KLM_GPTC_RESOURCE_VER");
    const isCurrent = (savedVer === ASSET_VERSION);
    let cachedCount = 0;

    if ("caches" in window) {
      try {
        const cache = await caches.open(RESOURCE_CACHE_NAME);
        const keys = await cache.keys();
        cachedCount = keys.length;
      } catch (e) {}
    }

    const totalRequired = RESOURCE_MANIFEST.length;
    const hasAll = totalRequired === 0 ? isCurrent : (isCurrent && cachedCount >= totalRequired);
    return {
      isCurrent,
      hasAll,
      cachedCount,
      totalRequired,
      savedVer: savedVer || "None"
    };
  },

  async downloadResources(onProgress) {
    const total = RESOURCE_MANIFEST.length;
    if (total === 0) {
      if (onProgress) onProgress(100, "Core Engine Ready", "0.0 MB / 0.0 MB");
      localStorage.setItem("KLM_GPTC_RESOURCE_VER", ASSET_VERSION);
      return true;
    }

    if (!("caches" in window)) {
      if (onProgress) onProgress(100, "Browser cache unavailable - streaming mode", "");
      return false;
    }

    const cache = await caches.open(RESOURCE_CACHE_NAME);
    let done = 0;
    let totalBytes = 0;

    for (const item of RESOURCE_MANIFEST) {
      try {
        const res = await fetch(item.url, { cache: "no-store" });
        if (res.ok) {
          const blob = await res.clone().blob();
          totalBytes += blob.size;
          await cache.put(item.url, res);
        }
      } catch (e) {
        console.warn("Resource fetch skipped:", item.url);
      }
      done++;
      const pct = Math.round((done / total) * 100);
      const mb = (totalBytes / (1024 * 1024)).toFixed(1);
      if (onProgress) onProgress(pct, `Downloading ${item.label}...`, `${mb} MB cached`);
    }

    localStorage.setItem("KLM_GPTC_RESOURCE_VER", ASSET_VERSION);
    return true;
  },

  async getStorageInfo() {
    let usageMB = 0;
    let quotaMB = 0;
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        usageMB = (est.usage || 0) / (1024 * 1024);
        quotaMB = (est.quota || 0) / (1024 * 1024);
      } catch (e) {}
    }
    const ver = localStorage.getItem("KLM_GPTC_RESOURCE_VER") || "Not Installed";
    return {
      version: ver,
      usageText: usageMB.toFixed(2) + " MB",
      quotaText: quotaMB > 0 ? Math.round(quotaMB) + " MB" : "Auto"
    };
  },

  async deleteAllResources() {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k.startsWith("klm-gptc-")).map((k) => caches.delete(k))
      );
    }
    localStorage.removeItem("KLM_GPTC_RESOURCE_VER");
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
    return true;
  },

  async reinstallResources() {
    await this.deleteAllResources();
    window.location.reload();
  }
};
