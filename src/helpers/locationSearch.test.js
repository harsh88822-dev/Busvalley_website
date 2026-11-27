import {
  locationOptionLabel,
  locationSearchBlob,
  textMatchesQuery,
} from "./locationSearch.js";

describe("locationSearch bilingual helpers", () => {
  test("label prefers localized name then AR/EN fallbacks", () => {
    expect(locationOptionLabel({ name: "Cairo", name_ar: "القاهرة" })).toBe(
      "Cairo"
    );
    expect(locationOptionLabel({ name: "", name_ar: "القاهرة" })).toBe(
      "القاهرة"
    );
    expect(locationOptionLabel("القاهرة")).toBe("القاهرة");
  });

  test("search blob includes AR and EN so either language matches", () => {
    const blob = locationSearchBlob({
      name: "Cairo",
      name_ar: "القاهرة",
      name_en: "Cairo",
    });
    expect(textMatchesQuery(blob, "Cairo")).toBe(true);
    expect(textMatchesQuery(blob, "قاه")).toBe(true);
  });
});
