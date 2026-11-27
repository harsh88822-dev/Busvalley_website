/**
 * Seat API flags often arrive as "0"/"1" strings (PHP).
 * Boolean("0") === true in JS, which painted every seat as booked.
 */

export const toSeatFlag = (value) =>
  value === true || value === 1 || value === "1";

/** Normalize booked/hold/blocked flags on a single seat object. */
export const normalizeSeatFlags = (seat) => {
  if (!seat || typeof seat !== "object") return seat;

  return {
    ...seat,
    isBooked:
      toSeatFlag(seat.isBooked) ||
      toSeatFlag(seat.isReserved) ||
      toSeatFlag(seat.booked),
    isHold: toSeatFlag(seat.isHold) || toSeatFlag(seat.hold),
    isBlocked: toSeatFlag(seat.isBlocked) || toSeatFlag(seat.blocked),
  };
};

/** Walk seatlayout rows (or flat list) and normalize flags. */
export const normalizeSeatLayout = (seatlayout) => {
  if (!Array.isArray(seatlayout)) return seatlayout;

  return seatlayout.map((row) => {
    if (Array.isArray(row)) {
      return row.map((seat) => normalizeSeatFlags(seat));
    }
    return normalizeSeatFlags(row);
  });
};
