import {
  enrichPickupDropPoints,
  resolvePointDisplayName,
} from "./bookingJourney.js";

describe("boarding point labels", () => {
  test("uses the stand name instead of a city-only detail", () => {
    expect(
      resolvePointDisplayName(
        { place: "القاهرة", detail: "القاهرة" },
        { stand_id: 9, stand_name: "رمسيس", detail: "القاهرة" },
        new Map([["9", "رمسيس"]])
      )
    ).toBe("رمسيس");
  });

  test("keeps a stand-only label when detail matches the stand", () => {
    expect(
      resolvePointDisplayName(
        { place: "رمسيس" },
        { stand_id: 9, name: "رمسيس", detail: "رمسيس" },
        new Map()
      )
    ).toBe("رمسيس");
  });

  test("enriches triplist pickup points with distinct stand names", () => {
    const pickupPoints = [
      { id: 1, time: "01:00AM", place: "القاهرة", pickid: 1 },
      { id: 2, time: "01:15AM", place: "القاهرة", pickid: 2 },
    ];
    const boardings = [
      { id: 1, stand_id: 10, stand_name: "عبد المنعم رياض", detail: "القاهرة", time: "01:00AM" },
      { id: 2, stand_id: 11, name: "رمسيس", detail: "القاهرة", time: "01:15AM" },
    ];

    const labels = enrichPickupDropPoints(pickupPoints, boardings, new Map()).map(
      (point) => point._displayName
    );

    expect(labels).toEqual(["عبد المنعم رياض", "رمسيس"]);
  });

  test("falls back to place when no stand name is available", () => {
    expect(
      resolvePointDisplayName({ place: "القاهرة", detail: "" }, null, new Map())
    ).toBe("القاهرة");
  });

  test("prefers place over city-only detail when stand name is missing", () => {
    expect(
      resolvePointDisplayName(
        { place: "رمسيس", detail: "القاهرة" },
        { detail: "القاهرة" },
        new Map()
      )
    ).toBe("رمسيس");
  });

  test("uses English stand_name from API when provided", () => {
    expect(
      resolvePointDisplayName(
        { place: "Cairo", stand_name: "Ramses" },
        null,
        new Map()
      )
    ).toBe("Ramses");
  });
});
