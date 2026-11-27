import { resolveAssetUrl } from "./getOptimizedUrl";

/** Load a remote image as a data URL so html2canvas/jsPDF can embed it. */
export const fetchImageAsDataUrl = async (url) => {
  const resolved = resolveAssetUrl(url);
  if (!resolved) return "";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(resolved, {
      mode: "cors",
      credentials: "omit",
      cache: "force-cache",
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return loadImageViaCanvas(resolved);
  }
};

const loadImageViaCanvas = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(""), 8000);
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          finish("");
          return;
        }
        ctx.drawImage(img, 0, 0);
        finish(canvas.toDataURL("image/png"));
      } catch {
        finish("");
      }
    };
    img.onerror = () => finish("");
    img.src = url;
  });

/** Wait until all `<img>` nodes inside `root` have loaded (or failed). */
export const waitForImagesInElement = (root, timeoutMs = 8000) => {
  if (!root) return Promise.resolve();
  const images = [...root.querySelectorAll("img")];
  if (!images.length) return Promise.resolve();

  const allLoaded = Promise.all(
    images.map(
      (img) =>
        new Promise((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        })
    )
  );

  const timeout = new Promise((resolve) => {
    setTimeout(resolve, timeoutMs);
  });

  return Promise.race([allLoaded, timeout]);
};

/**
 * Swap logo to an embeddable data URL before capture; restore afterward.
 * Returns a restore function.
 */
export const prepareTicketImagesForPdf = async (root, logoUrl, logoDataUrl) => {
  if (!root) return () => {};

  const logoEl = root.querySelector('img[alt="logo"]');
  const original = logoEl
    ? { src: logoEl.getAttribute("src") || "", display: logoEl.style.display }
    : null;

  let embeddedLogo = logoDataUrl || "";
  if (!embeddedLogo && logoUrl) {
    embeddedLogo = await fetchImageAsDataUrl(logoUrl);
  }

  if (logoEl) {
    if (embeddedLogo) {
      logoEl.src = embeddedLogo;
      logoEl.removeAttribute("crossorigin");
    } else {
      logoEl.style.display = "none";
    }
  }

  await waitForImagesInElement(root);

  return () => {
    if (!logoEl || !original) return;
    logoEl.style.display = original.display;
    if (original.src) logoEl.src = original.src;
    logoEl.crossOrigin = "anonymous";
  };
};

/** Keep the capture canvas inside the size mobile browsers will actually export. */
export const ticketCaptureScale = (width, height) => {
  const longest = Math.max(Number(width) || 0, Number(height) || 0, 1);
  return Math.min(2, 4096 / longest);
};

export const isIosDevice = () => {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
};

/**
 * Open the iPhone tab during the tap. Safari drops a download that starts
 * only after the ticket has been drawn, which leaves the button spinning.
 */
export const openPdfPreviewWindow = () => {
  if (!isIosDevice() || typeof window === "undefined") return null;
  const preview = window.open("", "_blank");
  if (!preview) return null;
  try {
    preview.document.open();
    preview.document.write(
      "<!doctype html><title>PDF</title><p style=\"font-family:-apple-system,sans-serif;padding:24px\">Preparing PDF...</p>"
    );
    preview.document.close();
  } catch {
    // The tab can still receive the file.
  }
  return preview;
};

const triggerBlobDownload = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 120000);
};

/**
 * Save a jsPDF file.
 * Desktop uses a download link. iPhone uses the tab opened on tap, because a
 * data-URL or a share sheet started after drawing never finishes.
 * Returns { status: "opened" } or { status: "needs-tap", blob, fileName }
 * when the phone blocked that tab.
 */
export const savePdfDocument = async (pdf, fileName, options = {}) => {
  const name = /\.pdf$/i.test(fileName) ? fileName : `${fileName}.pdf`;
  const blob = pdf.output("blob");
  const previewWindow = options.previewWindow;

  if (previewWindow && !previewWindow.closed) {
    const url = URL.createObjectURL(blob);
    try {
      previewWindow.location.replace(url);
    } catch {
      previewWindow.location.href = url;
    }
    setTimeout(() => URL.revokeObjectURL(url), 120000);
    return { status: "opened" };
  }

  if (!isIosDevice()) {
    triggerBlobDownload(blob, name);
    return { status: "opened" };
  }

  return { status: "needs-tap", blob, fileName: name };
};

/** Second tap, still inside the user gesture, so iPhone will share or open the file. */
export const openReadyPdf = async ({ blob, fileName }) => {
  const name = fileName || "ticket.pdf";
  const file = new File([blob], name, { type: "application/pdf" });
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }

  const url = URL.createObjectURL(blob);
  const opened = window.open(url, "_blank");
  if (!opened) triggerBlobDownload(blob, name);
  setTimeout(() => URL.revokeObjectURL(url), 120000);
};

export const withTimeout = (promise, ms, message) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });

/** Draw a tall ticket canvas across as many A4 pages as it needs. */
export const addCanvasToPdf = (pdf, canvas) => {
  const margin = 8;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const printableWidth = pageWidth - margin * 2;
  const printableHeight = pageHeight - margin * 2;
  const imgWidth = printableWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  const imgData = canvas.toDataURL("image/jpeg", 0.92);
  let remaining = imgHeight;
  let offset = margin;

  pdf.addImage(imgData, "JPEG", margin, offset, imgWidth, imgHeight);
  remaining -= printableHeight;

  while (remaining > 1) {
    offset = margin - (imgHeight - remaining);
    pdf.addPage();
    pdf.addImage(imgData, "JPEG", margin, offset, imgWidth, imgHeight);
    remaining -= printableHeight;
  }
};

/** Swap live canvases (the QR code) for images html2canvas can clone. */
export const replaceCanvasesWithImages = (root) => {
  if (!root) return () => {};
  const swaps = [];
  root.querySelectorAll("canvas").forEach((canvas) => {
    let url = "";
    try {
      url = canvas.toDataURL("image/png");
    } catch {
      url = "";
    }
    if (!url) return;
    const img = document.createElement("img");
    img.src = url;
    img.alt = "";
    img.style.width = canvas.style.width || `${canvas.clientWidth || canvas.width}px`;
    img.style.height = canvas.style.height || `${canvas.clientHeight || canvas.height}px`;
    canvas.replaceWith(img);
    swaps.push({ img, canvas });
  });
  return () => {
    swaps.forEach(({ img, canvas }) => {
      if (img.isConnected) img.replaceWith(canvas);
    });
  };
};

/** Sanitize cloned ticket DOM before html2canvas reads it. */
export const sanitizeClonedTicketForPdf = (clonedRoot, embeddedLogo) => {
  if (!clonedRoot) return;

  clonedRoot.style.padding = "20px";
  clonedRoot.style.background = "#ffffff";

  clonedRoot.querySelectorAll("img").forEach((img) => {
    if (img.getAttribute("alt") === "logo") {
      if (embeddedLogo) {
        img.src = embeddedLogo;
        img.removeAttribute("crossorigin");
      } else {
        img.remove();
      }
    }
  });
};
