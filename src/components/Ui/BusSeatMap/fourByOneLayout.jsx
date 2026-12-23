import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import steering from "../../../assets/images/steering.svg";
import selectedSeatIcon from "../../../assets/selected-seat.svg";
import Alert from "../../../bootstrap/Alert";
import languageData from "../../../lib/lang.config.json";
import { normalizeSeatFlags } from "../../../helpers/seatFlags.js";
import BusFacilities from "../BusFacilities/index.jsx";
import SeatCount from "../SeatCount/index.jsx";
import { toast } from "react-toastify";
import {
  BusFacilitiesWrapper,
  BusSeatMapWrapper,
  LeftSide,
  LeftSideWrapper,
  RightSide,
  SeatCoutWrapper,
  SeatLegend,
  SeatType,
  SeatTypeHeader,
  SeatUl,
  SeatWrapper,
  SingleSeat,
  Steering,
  SeatNumberBox,
} from "./BusSeatMap.styles.js";
import available from "../../../assets/seatmap/economy.svg";
import underProcess from "../../../assets/seatmap/selected.svg";
import premiumClass from "../../../assets/seatmap/other-class.svg";
import premiumClassUnderProcess from "../../../assets/seatmap/other-class-booking.svg";
import unavailable from "../../../assets/seatmap/unavailable.svg";
import booked from "../../../assets/seatmap/booked.svg";
import downstearies from "../../../assets/seatmap/stairs-down.svg";
import upstearies from "../../../assets/seatmap/stairs-down.svg";

const FourByOneLayout = ({ seats, onSeatSelect, selectedSeatNumbers = [] }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const alt = (key, fallback) => languageData?.[key]?.[lang] || fallback;
  const seatNumberRef = useRef(null);
  const seatlayout = seats?.seatlayout;
  const seatInfo = seats?.seatinfo;
  const forthSeatNumber = seatInfo?.forth_seat === "1" ? "4" : null;
  const lastSeatNumber = seatInfo?.last_seat === "1" ? "13" : null;

  const customSeatLayout = [
    [
      { id: "steering", isSteering: true }, // Steering wheel
      null,
      null,
      { id: 1, seatNumber: "1", isBooked: false },
    ],
    [
      { id: 2, seatNumber: "2", isBooked: false },
      { id: 3, seatNumber: "3", isBooked: false },
      { id: 4, seatNumber: "4", isBooked: false },
      { id: 5, seatNumber: "5", isBooked: false, isDoor: true, inSide: true },
    ],
    [
      { id: 5, seatNumber: "5", isBooked: false },
      { id: 6, seatNumber: "6", isBooked: false },
      null,
      { id: 7, seatNumber: "7", isBooked: false },
    ],
    [
      { id: 8, seatNumber: "8", isBooked: false },
      { id: 9, seatNumber: "9", isBooked: false },
      null,
      { id: 10, seatNumber: "10", isBooked: false },
    ],
    [
      { id: 11, seatNumber: "11", isBooked: false },
      { id: 12, seatNumber: "12", isBooked: false },
      { id: 13, seatNumber: "13", isBooked: false },
      { id: 14, seatNumber: "14", isBooked: false },
    ],
  ];

  const seatMap = new Map();

  seatlayout?.flat().forEach((seat) => {
    if (seat && typeof seat === "object" && seat.seatName) {
      seatMap.set(seat.seatName, seat);
    }
  });

  // Merge into custom layout
  const mergedSeatLayout = customSeatLayout.map((row) =>
    row.map((seat) => {
      if (seat && seat.seatNumber) {
        const apiSeat = seatMap.get(seat.seatNumber);

        let updatedSeat = { ...seat };

        // Merge API seat data if found
        if (apiSeat) {
          updatedSeat = { ...updatedSeat, ...normalizeSeatFlags(apiSeat) };
        }

        // Block 4th seat when forth_seat is 1, 13th seat when last_seat is 1 (from triplist API)
        if (updatedSeat.seatNumber === forthSeatNumber || updatedSeat.seatNumber === lastSeatNumber) {
          updatedSeat = { ...updatedSeat, isBlocked: true };
        }

        return updatedSeat;
      }

      return seat;
    })
  );

  return (
    <SeatWrapper>
      {mergedSeatLayout.map((row, rowIndex) => (
        <SeatUl key={rowIndex} nmb={row.length}>
          {row.map((item, colIndex) => {
            return (
              <SingleSeat key={colIndex}>
                {item?.isSteering ? (
                  <Steering>
                    <img src={steering} alt={alt("seat_alt_steering", "Steering")} />
                  </Steering>
                ) : item?.isDoor ? (
                  <div style={{ position: "relative" }}>
                    <img
                      src={item?.inSide ? downstearies : upstearies}
                      alt={item?.inSide ? alt("seat_alt_door", "Door") : alt("seat_alt_down", "Down")}
                      style={{
                        display: "block",
                        transition: "all 0.4s ease 0s",
                        marginRight: "12px",
                      }}
                    />
                  </div>
                ) : item?.seatNumber ? (
                  item?.isBlocked ? (
                    <>
                      <img src={unavailable} alt={alt("seat_alt_unavailable", "Unavailable seat")} />
                    </>
                  ) : (
                    <div
                      ref={seatNumberRef}
                      onClick={(e) => {
                        onSeatSelect(e, item); // Make sure item contains all seat data including seatClassName
                      }}
                      data-seatno={item.seatNumber}
                      data-seat-status={
                        item.isBooked
                          ? "booked"
                          : item.isHold || selectedSeatNumbers.some(s => s.seatNumber === item.seatNumber)
                            ? "unavailable"
                            : "available"
                      }
                      data-seat-classname={item.seatClassName}
                      style={{ position: "relative", display: "inline-block" }}
                    >
                      {item.isBooked ? (
                        <img src={booked} alt={alt("seat_alt_booked", "Booked seat")} />
                      ) : (item.isHold || selectedSeatNumbers.some(s => s.seatNumber === item.seatNumber)) ? (
                        item.seatClassName === "Economy" ? (
                          <img src={underProcess} alt={alt("seat_alt_economy_hold", "Economy seat on hold")} />
                        ) : (
                          <img
                            src={premiumClassUnderProcess}
                            alt={alt("seat_alt_premium_hold", "Premium seat on hold")}
                          />
                        )
                      ) : item.seatClassName === "Economy" ? (
                        <img src={available} alt={alt("seat_alt_economy", "Economy seat")} />
                      ) : (
                        <img src={premiumClass} alt={alt("seat_alt_premium", "Premium seat")} />
                      )}
                      <SeatNumberBox>{item.seatNumber}</SeatNumberBox>
                    </div>
                  )
                ) : null}
              </SingleSeat>
            );
          })}
        </SeatUl>
      ))}
    </SeatWrapper>
  );
};

export default FourByOneLayout;
