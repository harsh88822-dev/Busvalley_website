import {
  mergeLangFetchInit,
  normalizeApiLang,
  withLangQuery,
} from "./apiLanguage.js";

describe("apiLanguage", () => {
  test("normalizes language codes to ar|en", () => {
    expect(normalizeApiLang("ar")).toBe("ar");
    expect(normalizeApiLang("AR-EG")).toBe("ar");
    expect(normalizeApiLang("en")).toBe("en");
    expect(normalizeApiLang("")).toBe("en");
  });

  test("appends lang and language query params", () => {
    expect(withLangQuery("https://api.example/locations", "ar")).toBe(
      "https://api.example/locations?lang=ar&language=ar"
    );
    expect(withLangQuery("https://api.example/locations?x=1", "en")).toBe(
      "https://api.example/locations?x=1&lang=en&language=en"
    );
  });

  test("sets Accept-Language header", () => {
    const init = mergeLangFetchInit("ar", { method: "GET" });
    expect(init.headers["Accept-Language"]).toBe("ar");
    expect(init.method).toBe("GET");
  });
});
