import { useMemo } from "react";
import { useSelector } from "react-redux";
import steering from "../../../assets/images/steering.svg";
import economyIcon from "../../../assets/seatmap/economy.svg";
import selectedIcon from "../../../assets/seatmap/selected.svg";
import bookedIcon from "../../../assets/seatmap/booked.svg";
import unavailableIcon from "../../../assets/seatmap/unavailable.svg";
import doorIcon from "../../../assets/seatmap/stairs-down.svg";
import premiumClass from "../../../assets/seatmap/other-class.svg";
import premiumHold from "../../../assets/seatmap/other-class-booking.svg";
import languageData from "../../../lib/lang.config.json";
import { normalizeSeatFlags } from "../../../helpers/seatFlags.js";
import "../ChangeSeatMap/seatmap.css";

/** The new coach is only for the 14-seat map. 33, 61, 49, 24 and the rest stay on the older layouts. */
export const isFourteenSeatBus = (seats) => Number(seats?.totalseat) === 14;

/**
 * Same cells as the existing 14-seat (4-1) map.
 * Seat 1 sits beside the driver. The door stays after seat 4.
 * Later rows keep the aisle before seats 7 and 10.
 */
const COACH_ROWS = [
  [
    { id: "steering", isSteering: true },
    null,
    null,
    { seatNumber: "1" },
  ],
  [
    { seatNumber: "2" },
    { seatNumber: "3" },
    { seatNumber: "4" },
    { isDoor: true },
  ],
  [
    { seatNumber: "5" },
    { seatNumber: "6" },
    null,
    { seatNumber: "7" },
  ],
  [
    { seatNumber: "8" },
    { seatNumber: "9" },
    null,
    { seatNumber: "10" },
  ],
  [
    { seatNumber: "11" },
    { seatNumber: "12" },
    { seatNumber: "13" },
    { seatNumber: "14" },
  ],
];

const indexApiSeats = (seatlayout) => {
  const map = new Map();
  const walk = (node) => {
    if (node == null) return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (typeof node !== "object") return;
    const name = node.seatName || node.seatNumber;
    if (name == null || String(name).trim() === "") return;
    map.set(String(name), normalizeSeatFlags(node));
  };
  walk(seatlayout);
  return map;
};

const FourteenSeatLayout = ({ seats, onSeatSelect, selectedSeatNumbers = [] }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const text = (key, fallback) => languageData?.[key]?.[lang] || fallback;

  const apiSeats = useMemo(() => indexApiSeats(seats?.seatlayout), [seats?.seatlayout]);
  const blockedNumbers = useMemo(() => {
    const blocked = new Set();
    const info = seats?.seatinfo || seats || {};
    if (String(info.forth_seat) === "1") blocked.add("4");
    if (String(info.last_seat) === "1") blocked.add("13");
    return blocked;
  }, [seats]);

  const selected = useMemo(
    () => new Set((selectedSeatNumbers || []).map((seat) => String(seat.seatNumber))),
    [selectedSeatNumbers]
  );

  const rows = useMemo(
    () =>
      COACH_ROWS.map((row) =>
        row.map((cell) => {
          if (!cell?.seatNumber) return cell;
          const api = apiSeats.get(String(cell.seatNumber));
          const merged = {
            ...(api || {}),
            seatNumber: String(cell.seatNumber),
            seatName: api?.seatName || String(cell.seatNumber),
          };
          if (blockedNumbers.has(String(cell.seatNumber))) merged.isBlocked = true;
          return merged;
        })
      ),
    [apiSeats, blockedNumbers]
  );

  const choose = (seat) => {
    if (!seat || seat.isBooked || seat.isBlocked) return;
    const mine = selected.has(String(seat.seatNumber));
    if (seat.isHold && !mine) return;
    onSeatSelect?.(
      { currentTarget: { dataset: { seatStatus: mine ? "unavailable" : "available" } } },
      seat
    );
  };

  const paint = (seat) => {
    const mine = selected.has(String(seat.seatNumber));
    const economy = seat.seatClassName === "Economy" || !seat.seatClassName;
    if (seat.isBlocked) return { state: "blocked", icon: unavailableIcon, clickable: false };
    if (seat.isBooked) return { state: "booked", icon: bookedIcon, clickable: false };
    if (seat.isHold || mine) {
      return {
        state: "selected",
        icon: economy ? selectedIcon : premiumHold,
        clickable: mine || !seat.isHold,
      };
    }
    return {
      state: "available",
      icon: economy ? economyIcon : premiumClass,
      clickable: true,
    };
  };

  return (
    <div className="bv-edit-seatmap">
      <div className="bv-seatmap">
        <div className="bv-seatmap__stage">
          <div className="bv-seatmap__coach">
            <div className="bv-seatmap__bus">
              <div className="bv-seatmap__nose" aria-hidden="true">
                <span className="bv-seatmap__mirror bv-seatmap__mirror--left" />
                <div className="bv-seatmap__windshield">
                  <span className="bv-seatmap__front-label">
                    {text("ticket_edit_seat_front", "FRONT")}
                  </span>
                </div>
                <span className="bv-seatmap__mirror bv-seatmap__mirror--right" />
              </div>
              <div className="bv-seatmap__cabin">
                <div className="bv-admin-grid">
                  <img className="bv-seatmap__steering" src={steering} alt="" />
                  <span />
                  <span />
                  <SeatButton seat={rows[0][3]} paint={paint} onChoose={choose} />
                </div>
                {rows.slice(1).map((row, rowIndex) => (
                  <div className="bv-admin-grid" key={rowIndex}>
                    {row.map((cell, columnIndex) => {
                      if (!cell) return <span key={columnIndex} />;
                      if (cell.isDoor) {
                        return (
                          <div className="bv-seatmap__door" key={columnIndex}>
                            <img className="bv-seatmap__facility-icon" src={doorIcon} alt="" />
                            <span className="bv-seatmap__door-label">
                              {text("booking_page_stairs_down", "Door")}
                            </span>
                          </div>
                        );
                      }
                      return (
                        <SeatButton
                          key={cell.seatNumber || columnIndex}
                          seat={cell}
                          paint={paint}
                          onChoose={choose}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="bv-seatmap__tail" aria-hidden="true">
                <span className="bv-seatmap__bumper" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SeatButton = ({ seat, paint, onChoose }) => {
  if (!seat?.seatNumber) return <span />;
  const view = paint(seat);
  return (
    <button
      type="button"
      className={`bv-seat bv-seat--${view.state}`}
      disabled={!view.clickable}
      aria-pressed={view.state === "selected"}
      onClick={() => onChoose(seat)}
    >
      <img className="bv-seat__icon" src={view.icon} alt="" />
      <span className="bv-seat__num">{seat.seatNumber}</span>
    </button>
  );
};

export default FourteenSeatLayout;
