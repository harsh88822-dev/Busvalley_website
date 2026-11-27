/**
 * Recover from stale JS chunks after deploy (ChunkLoadError / HTML returned for .js).
 * Reloads once per tab session so users get a fresh index.html + chunk manifest.
 */

const CHUNK_RELOAD_KEY = "busvalley_chunk_reload_attempted";

const isChunkLoadFailure = (message) => {
  const msg = String(message || "");
  return (
    msg.includes("Loading chunk") ||
    msg.includes("ChunkLoadError") ||
    msg.includes("Failed to fetch dynamically imported module") ||
    (msg.includes("Unexpected token '<'") && /\.chunk\.js/i.test(msg))
  );
};

export const registerChunkLoadRecovery = () => {
  const reloadOnce = () => {
    if (sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
      return;
    }
    sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
    window.location.reload();
  };

  window.addEventListener("unhandledrejection", (event) => {
    const reason = event?.reason;
    const message = reason?.message || reason?.name || String(reason || "");
    if (reason?.name === "ChunkLoadError" || isChunkLoadFailure(message)) {
      event.preventDefault();
      reloadOnce();
    }
  });

  window.addEventListener("error", (event) => {
    const target = event?.target;
    const isScriptChunk =
      target?.tagName === "SCRIPT" &&
      typeof target?.src === "string" &&
      target.src.includes("/static/js/");

    if (isScriptChunk || isChunkLoadFailure(event?.message)) {
      reloadOnce();
    }
  });

  window.addEventListener("load", () => {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  });
};
