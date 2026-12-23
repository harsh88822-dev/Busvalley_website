import { useMemo } from "react";
import steering from "../../../assets/images/steering.svg";
import economyIcon from "../../../assets/seatmap/economy.svg";
import selectedIcon from "../../../assets/seatmap/selected.svg";
import bookedIcon from "../../../assets/seatmap/booked.svg";
import unavailableIcon from "../../../assets/seatmap/unavailable.svg";
import otherClassIcon from "../../../assets/seatmap/other-class.svg";
import otherClassBookingIcon from "../../../assets/seatmap/other-class-booking.svg";
import doorIcon from "../../../assets/seatmap/stairs-down.svg";
import wcIcon from "../../../assets/seatmap/wc.svg";
import { normalizeSeatFlags } from "../../../helpers/seatFlags";
import { buildAdminSeatLayout, seatKey } from "../../../services/ticketEditApi";
import languageData from "../../../lib/lang.config.json";
import { Hint } from "./ChangeSeatMap.styles";
import "./seatmap.css";

const readLang = () => {
  try {
    return localStorage.getItem("lang") || "en";
  } catch (error) {
    return "en";
  }
};

const seatLabel = (key, fallback) =>
  languageData?.[key]?.[readLang()] || fallback;

const iconFor = {
  available: economyIcon,
  selected: selectedIcon,
  booked: bookedIcon,
  blocked: unavailableIcon,
  hold: selectedIcon,
  other: otherClassIcon,
  otherSelected: otherClassBookingIcon,
  otherHold: otherClassBookingIcon,
};

const indexLiveSeats = (payload) => {
  const byName = new Map();
  const walk = (node) => {
    if (node == null) return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (typeof node !== "object") return;
    const name = node.seatName || node.seatNumber;
    if (name == null || String(name).trim() === "") return;
    byName.set(seatKey(name), normalizeSeatFlags(node));
  };
  walk(payload?.seatlayout);
  return byName;
};

const OPEN_STATES = new Set(["available", "selected", "other", "otherSelected"]);

const SeatTile = ({ name, state, locked, onChoose }) => (
  <button
    type="button"
    className={`bv-seat bv-seat--${state}`}
    disabled={locked || !OPEN_STATES.has(state)}
    aria-pressed={state === "selected"}
    onClick={() => onChoose(name, state)}
  >
    <img className="bv-seat__icon" src={iconFor[state]} alt="" />
    <span className="bv-seat__num">{name}</span>
  </button>
);

const DoorTile = ({ label }) => (
  <div className="bv-seatmap__door">
    <img className="bv-seatmap__facility-icon" src={doorIcon} alt="" />
    <span className="bv-seatmap__door-label">{label}</span>
  </div>
);

const ChangeSeatMap = ({
  seatMap,
  unavailableSeats = [],
  liveSeats = null,
  ownSeats = [],
  sameRun = false,
  selectedSeats = [],
  requiredCount = 0,
  locked = false,
  onToggle,
  onFull,
  chooseLabel,
  labels = {},
}) => {
  const layout = useMemo(() => buildAdminSeatLayout(seatMap), [seatMap]);
  const blocked = useMemo(
    () => new Set((unavailableSeats || []).map(seatKey)),
    [unavailableSeats]
  );
  const selected = useMemo(
    () => new Set((selectedSeats || []).map(seatKey)),
    [selectedSeats]
  );
  const own = useMemo(
    () => (sameRun ? new Set((ownSeats || []).map(seatKey)) : new Set()),
    [ownSeats, sameRun]
  );
  const live = useMemo(() => indexLiveSeats(liveSeats), [liveSeats]);
  const text = {
    available: labels.available || seatLabel("ticket_edit_seat_available", "Available"),
    underBooking:
      labels.underBooking || seatLabel("ticket_edit_seat_under_booking", "Under booking"),
    unavailable:
      labels.unavailable || seatLabel("ticket_edit_seat_unavailable", "Unavailable"),
    booked: labels.booked || seatLabel("ticket_edit_seat_booked", "Booked"),
    otherClass: labels.otherClass || seatLabel("ticket_edit_seat_other_class", "Other class"),
    otherClassBooking:
      labels.otherClassBooking ||
      seatLabel("ticket_edit_seat_other_class_booking", "Other class booking"),
    door: labels.door || seatLabel("ticket_edit_seat_door", "Door"),
    wc: labels.wc || seatLabel("ticket_edit_seat_wc", "WC"),
    front: labels.front || seatLabel("ticket_edit_seat_front", "FRONT"),
  };

  const stateFor = (name) => {
    const key = seatKey(name);
    const info = live.get(key);
    const economy = !info?.seatClassName || info.seatClassName === "Economy";
    if (selected.has(key)) return economy ? "selected" : "otherSelected";
    if (own.has(key)) return economy ? "available" : "other";

    const structural =
      (String(liveSeats?.forth_seat) === "1" && key === "4") ||
      (String(liveSeats?.last_seat) === "1" && key === "13");
    if (info) {
      if (info.isBlocked || structural) return "blocked";
      if (info.isBooked) return "booked";
      if (info.isHold) return economy ? "hold" : "otherHold";
      return economy ? "available" : "other";
    }
    if (structural) return "blocked";
    if (blocked.has(key)) return "booked";
    return "available";
  };

  const choose = (name, state) => {
    if (locked || !OPEN_STATES.has(state)) return;
    if ((state === "available" || state === "other") && selected.size >= requiredCount) {
      if (onFull) onFull();
      return;
    }
    onToggle(String(name));
  };

  const coach = (body) => (
    <div className="bv-edit-seatmap">
      <div className="bv-seatmap">
        <ul className="bv-seatmap__legend">
          <li className="bv-seatmap__legend-item">
            <img className="bv-seatmap__swatch" src={economyIcon} alt="" />
            <span>{text.available}</span>
          </li>
          <li className="bv-seatmap__legend-item">
            <img className="bv-seatmap__swatch" src={selectedIcon} alt="" />
            <span>{text.underBooking}</span>
          </li>
          <li className="bv-seatmap__legend-item">
            <img className="bv-seatmap__swatch" src={unavailableIcon} alt="" />
            <span>{text.unavailable}</span>
          </li>
          <li className="bv-seatmap__legend-item">
            <img className="bv-seatmap__swatch" src={bookedIcon} alt="" />
            <span>{text.booked}</span>
          </li>
          <li className="bv-seatmap__legend-item">
            <img className="bv-seatmap__swatch" src={otherClassIcon} alt="" />
            <span>{text.otherClass}</span>
          </li>
          <li className="bv-seatmap__legend-item">
            <img className="bv-seatmap__swatch" src={otherClassBookingIcon} alt="" />
            <span>{text.otherClassBooking}</span>
          </li>
          <li className="bv-seatmap__legend-item">
            <img className="bv-seatmap__swatch" src={doorIcon} alt="" />
            <span>{text.door}</span>
          </li>
          <li className="bv-seatmap__legend-item">
            <img className="bv-seatmap__swatch" src={wcIcon} alt="" />
            <span>{text.wc}</span>
          </li>
        </ul>
        <div className="bv-seatmap__stage">
          <div className="bv-seatmap__coach">
            <div className="bv-seatmap__bus">
              <div className="bv-seatmap__nose" aria-hidden="true">
                <span className="bv-seatmap__mirror bv-seatmap__mirror--left" />
                <div className="bv-seatmap__windshield">
                  <span className="bv-seatmap__front-label">{text.front}</span>
                </div>
                <span className="bv-seatmap__mirror bv-seatmap__mirror--right" />
              </div>
              <div className="bv-seatmap__cabin book-seat-map">{body}</div>
              <div className="bv-seatmap__tail" aria-hidden="true">
                <span className="bv-seatmap__bumper" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  let body = null;
  if (layout.kind === "default3" && layout.firstSeat) {
    body = (
      <>
        <div className="bv-admin-grid">
          <img className="bv-seatmap__steering" src={steering} alt="" />
          <span />
          <span />
          <SeatTile
            name={layout.firstSeat}
            state={stateFor(layout.firstSeat)}
            locked={locked}
            onChoose={choose}
          />
        </div>
        <div className="bv-admin-grid">
          {layout.cells.map((cell, index) => {
            if (cell.type === "door") return <DoorTile key={`door-${index}`} label={text.door} />;
            if (cell.type === "gap") return <span key={`gap-${index}`} />;
            return (
              <SeatTile
                key={cell.seatName}
                name={cell.seatName}
                state={stateFor(cell.seatName)}
                locked={locked}
                onChoose={choose}
              />
            );
          })}
        </div>
      </>
    );
  } else if (layout.kind === "rows" && layout.rows.length) {
    body = (
      <>
        <div className="bv-admin-grid">
          <img className="bv-seatmap__steering" src={steering} alt="" />
          <span />
          <span />
          <DoorTile label={text.door} />
        </div>
        {layout.rows.map((row, rowIndex) => (
          <div
            className="bv-admin-grid"
            key={rowIndex}
            style={{ gridTemplateColumns: `repeat(${Math.max(row.length, 1)}, 52px)` }}
          >
            {row.map((cell, columnIndex) => {
              if (!cell?.seatName) return <span key={`gap-${columnIndex}`} />;
              return (
                <SeatTile
                  key={cell.seatName}
                  name={cell.seatName}
                  state={stateFor(cell.seatName)}
                  locked={locked}
                  onChoose={choose}
                />
              );
            })}
          </div>
        ))}
      </>
    );
  }

  return (
    <div>
      <Hint>{chooseLabel}</Hint>
      {body ? coach(body) : null}
    </div>
  );
};

export default ChangeSeatMap;
