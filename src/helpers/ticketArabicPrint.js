/** Keep Arabic ticket text connected in html2canvas / print clones. */
export const applyArabicTicketCloneStyles = (doc) => {
  if (!doc?.querySelectorAll) return;

  const selectors =
    ".ticket-company-name, .ticket-route-text, .ticket-arabic-value, .arabic-safe-text, [lang='ar'], [dir='rtl']";
  doc.querySelectorAll(selectors).forEach((el) => {
    el.style.letterSpacing = "0";
    el.style.textTransform = "none";
    el.style.fontFamily =
      '"Noto Naskh Arabic", "Segoe UI", Tahoma, "Arial", sans-serif';
    el.style.fontFeatureSettings = '"liga" 1, "calt" 1';
    el.style.fontVariantLigatures = "normal";
    el.style.unicodeBidi = "plaintext";
    el.style.whiteSpace = "pre";
    el.style.wordSpacing = "normal";
  });

  doc.querySelectorAll(".ticket-company-name .arabic-word-gap").forEach((gap) => {
    gap.style.display = "inline-block";
    gap.style.minWidth = "0.35em";
    gap.style.width = "0.35em";
  });
};
