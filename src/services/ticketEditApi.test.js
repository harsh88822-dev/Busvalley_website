import {
  applyUnavailableToRows,
  buildAdminSeatLayout,
  buildRowsFromSeatMap,
  classifyEditError,
  diffSeatSelection,
  formatSeatList,
  formatStandLabel,
  isSeatSelectionComplete,
  pollEditPaymentStatus,
  toNumber,
  unavailableForEdit,
} from "./ticketEditApi";

describe("toNumber", () => {
  test("parses numeric strings from the API", () => {
    expect(toNumber("450.00")).toBe(450);
    expect(toNumber("74")).toBe(74);
    expect(toNumber("1,250.50")).toBe(1250.5);
    expect(toNumber(12)).toBe(12);
  });

  test("leaves empty values empty and does not coerce booleans", () => {
    expect(toNumber(null)).toBeNull();
    expect(toNumber("")).toBeNull();
    expect(toNumber(true)).toBeNull();
    expect(toNumber(false)).toBeNull();
  });
});

describe("seat selection", () => {
  test("requires exactly the ticket seat count", () => {
    expect(isSeatSelectionComplete(["7", "8"], 2)).toBe(true);
    expect(isSeatSelectionComplete(["7"], 2)).toBe(false);
    expect(isSeatSelectionComplete(["7", "8", "9"], "2")).toBe(false);
    expect(isSeatSelectionComplete([], 0)).toBe(false);
  });

  test("marks only unavailable seats as booked and ignores the seat API booked flag", () => {
    const rows = applyUnavailableToRows(
      [[{ seatName: "7", isBooked: true, isHold: true }, { seatName: "8", isBooked: "1" }]],
      ["8"]
    );
    expect(rows[0][0].isBooked).toBe(false);
    expect(rows[0][0].isHold).toBe(false);
    expect(rows[0][1].isBooked).toBe(true);
  });

  test("builds a 2-2 aisle layout from seat_map", () => {
    const rows = buildRowsFromSeatMap(
      { seats: ["1", "2", "3", "4"], layout: [2, 2] },
      ["3"]
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].map((cell) => (cell ? cell.seatName : null))).toEqual([
      "1",
      "2",
      null,
      "3",
      "4",
    ]);
    expect(rows[0][3].isBooked).toBe(true);
    expect(rows[0][0].isBooked).toBe(false);
  });

  test("keeps the passenger's seats open on the same bus run", () => {
    expect(
      unavailableForEdit({
        unavailable: ["1", "2", "3", "4", "9"],
        ticketSeats: ["1", "2", "3", "4"],
        sameRun: true,
      })
    ).toEqual(["9"]);
    expect(
      unavailableForEdit({
        unavailable: ["1", "2"],
        ticketSeats: ["1"],
        sameRun: false,
      })
    ).toEqual(["1", "2"]);
    expect(
      unavailableForEdit({
        unavailable: ["01", "8", "9"],
        ticketSeats: ["1", "8"],
        sameRun: true,
      })
    ).toEqual(["9"]);
  });

  test("lists released and added seats with the seat map's labels and order", () => {
    const mapSeats = ["01", "02", "03", "04", "05", "06", "07", "08"];
    expect(diffSeatSelection(["1", "2", "3", "4"], ["8", "1", "2", "7"], mapSeats)).toEqual({
      released: ["03", "04"],
      added: ["07", "08"],
      changed: true,
    });
    expect(diffSeatSelection(["1", "2"], ["02", "1"], mapSeats)).toEqual({
      released: [],
      added: [],
      changed: false,
    });
    expect(diffSeatSelection(["1", "2"], ["1"], mapSeats)).toEqual({
      released: ["02"],
      added: [],
      changed: true,
    });
    expect(diffSeatSelection(["A1"], ["B2"], [])).toEqual({
      released: ["A1"],
      added: ["B2"],
      changed: true,
    });
  });

  test("keeps a seat list in reading order and shows a dash when empty", () => {
    expect(formatSeatList(["3", "4"])).toBe("\u20663, 4\u2069");
    expect(formatSeatList([])).toBe("—");
  });

  test("keeps a stand time together beside an Arabic name", () => {
    const label = formatStandLabel({ name: "عبد المنعم رياض", time: "04:00PM" });
    expect(label.startsWith("\u206604:00 PM\u2069")).toBe(true);
    expect(label).toContain("عبد المنعم رياض");
  });

  test("matches the admin 14-seat coach: seat 1 by the driver, then door and aisle", () => {
    const seats = Array.from({ length: 14 }, (_, index) => String(index + 1));
    const layout = buildAdminSeatLayout({ seats, layout: [2, 2] });
    expect(layout.kind).toBe("default3");
    expect(layout.firstSeat).toBe("1");
    expect(layout.cells.map((cell) => (cell.type === "seat" ? cell.seatName : cell.type))).toEqual([
      "2",
      "3",
      "4",
      "door",
      "5",
      "6",
      "gap",
      "7",
      "8",
      "9",
      "gap",
      "10",
      "11",
      "12",
      "13",
      "14",
    ]);
  });

  test("draws a 14-seat bus as 2-2 rows with an aisle", () => {
    const seats = Array.from({ length: 14 }, (_, index) => String(index + 1));
    const rows = buildRowsFromSeatMap({ seats, layout: [2, 2] }, []);
    expect(rows).toHaveLength(4);
    expect(rows[0].map((cell) => (cell ? cell.seatName : null))).toEqual([
      "1",
      "2",
      null,
      "3",
      "4",
    ]);
    expect(rows[3].map((cell) => (cell ? cell.seatName : null))).toEqual([
      "13",
      "14",
      null,
      null,
      null,
    ]);
  });
});

describe("edit error classification", () => {
  test("maps 402, 409 and 422 and keeps the server message", () => {
    expect(
      classifyEditError({ status: 402, message: "Wallet balance is too low" })
    ).toMatchObject({ code: 402, kind: "wallet_low", message: "Wallet balance is too low" });

    expect(
      classifyEditError({ status: 409, message: "Price changed" })
    ).toMatchObject({ code: 409, kind: "price_changed", message: "Price changed" });

    const notAllowed = classifyEditError({
      status: 422,
      message: "Return is before the outbound",
      body: { data: { errors: ["return_before_outbound"] } },
      errors: ["return_before_outbound"],
    });
    expect(notAllowed).toMatchObject({
      code: 422,
      kind: "not_allowed",
      message: "Return is before the outbound",
      errors: ["return_before_outbound"],
    });
  });
});

describe("pollEditPaymentStatus", () => {
  const poll = (statuses, extra = {}) => {
    let index = 0;
    let clock = 0;
    return pollEditPaymentStatus({
      reference: "ref",
      token: "token",
      language: "en",
      intervalMs: 3000,
      maxMs: 120000,
      fetchStatus: async () => ({ payment: { status: statuses[Math.min(index++, statuses.length - 1)] } }),
      sleep: async () => {
        clock += 3000;
      },
      now: () => clock,
      ...extra,
    });
  };

  test("stops when the payment is applied", async () => {
    const result = await poll(["pending", "pending", "applied"]);
    expect(result.payment.status).toBe("applied");
  });

  test("stops when the payment fails", async () => {
    const result = await poll(["pending", "failed"]);
    expect(result.payment.status).toBe("failed");
  });

  test("stops when the payment is cancelled", async () => {
    const result = await poll(["cancelled"]);
    expect(result.payment.status).toBe("cancelled");
  });

  test("stops at the hold deadline while still pending", async () => {
    const result = await poll(["pending"], { maxMs: 3000 });
    expect(result.payment.status).toBe("pending");
  });
});
