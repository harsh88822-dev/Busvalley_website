import {
  canShowTicketCancelButton,
  isJourneyDateEditedTicket,
} from "./passengerTicketsApi.js";

describe("cancel eligibility after journey date edit", () => {
  test("rescheduled tickets are treated as journey-date edited", () => {
    expect(
      isJourneyDateEditedTicket({
        is_rescheduled: 1,
        rescheduled_from_trip_id: 12,
      })
    ).toBe(true);
    expect(
      isJourneyDateEditedTicket({
        rescheduled_from_date: "2026-11-20",
      })
    ).toBe(true);
  });

  test("plain tickets remain cancellable in the list", () => {
    expect(
      canShowTicketCancelButton(
        { cancel_status: "0", cancellation_preview: { can_cancel: true } },
        { isPastTicket: false }
      )
    ).toBe(true);
  });

  test("hides cancel after journey date edit", () => {
    expect(
      canShowTicketCancelButton(
        {
          cancel_status: "0",
          is_rescheduled: true,
          cancellation_preview: { can_cancel: true },
        },
        { isPastTicket: false }
      )
    ).toBe(false);
  });

  test("respects API can_cancel false", () => {
    expect(
      canShowTicketCancelButton(
        { cancel_status: "0", cancellation_preview: { can_cancel: false } },
        { isPastTicket: false }
      )
    ).toBe(false);
  });
});
