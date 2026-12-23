import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
// import available from "../../../assets/available.svg";
import steering from "../../../assets/images/steering.svg";
import selectedSeatIcon from "../../../assets/selected-seat.svg";
// import unavailable from "../../../assets/unavailable.svg";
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
import wc from "../../../assets/seatmap/wc.svg";
import blockedSeat from "../../../assets/seatmap/unavailable.svg";

const TwoByTwoTTLayout = ({ seats, onSeatSelect, selectedSeatNumbers = [] }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const alt = (key, fallback) => languageData?.[key]?.[lang] || fallback;
  const seatNumberRef = useRef(null);
  const seatlayout = seats?.seatlayout;
  const totalSeats = seats?.totalseat;

  const customSeatLayout =
    totalSeats === "33"
      ? [
        [
          { id: "steering", isSteering: true },
          null,
          null,
          {
            id: 0,
            seatNumber: "0",
            isBooked: false,
            wc: false,
            isDoor: true,
            inSide: true,
          },
        ],
        [
          { id: 1, seatNumber: "1", isBooked: false, wc: false },
          { id: 2, seatNumber: "2", isBooked: false, wc: false },
          null,
          { id: 3, seatNumber: "3", isBooked: false, wc: false },
          { id: 4, seatNumber: "4", isBooked: false, wc: false },
        ],
        [
          { id: 5, seatNumber: "5", isBooked: false, wc: false },
          { id: 6, seatNumber: "6", isBooked: false, wc: false },
          null,
          { id: 7, seatNumber: "7", isBooked: false, wc: false },
          { id: 8, seatNumber: "8", isBooked: false, wc: false },
        ],
        [
          { id: 9, seatNumber: "9", isBooked: false, wc: false },
          { id: 10, seatNumber: "10", isBooked: false, wc: false },
          null,
          { id: 11, seatNumber: "11", isBooked: false, wc: false },
          { id: 12, seatNumber: "12", isBooked: false, wc: false },
        ],
        [
          { id: 13, seatNumber: "13", isBooked: false, wc: false },
          { id: 14, seatNumber: "14", isBooked: false, wc: false },
          null,
          { id: 15, seatNumber: "15", isBooked: false, wc: false },
          { id: 16, seatNumber: "16", isBooked: false, wc: false },
        ],
        [
          { id: 17, seatNumber: "17", isBooked: false, wc: false },
          { id: 18, seatNumber: "18", isBooked: false, wc: false },
          null,
          { id: 19, seatNumber: "19", isBooked: false, wc: false },
          { id: 20, seatNumber: "20", isBooked: false, wc: false },
        ],
        [
          { id: 21, seatNumber: "21", isBooked: false, wc: false },
          { id: 22, seatNumber: "22", isBooked: false, wc: false },
          null,
          null,
          { wc: true },
        ],
        [
          { id: 23, seatNumber: "23", isBooked: false, wc: false },
          { id: 24, seatNumber: "24", isBooked: false, wc: false },
          null,
          null,
          { isBooked: false, wc: false, isDoor: true, inSide: false },
        ],
        [
          { id: 25, seatNumber: "25", isBooked: false, wc: false },
          { id: 26, seatNumber: "26", isBooked: false, wc: false },
          null,
          { id: 27, seatNumber: "27", isBooked: false, wc: false },
          { id: 28, seatNumber: "28", isBooked: false, wc: false },
        ],
        [
          { id: 29, seatNumber: "29", isBooked: false, wc: false },
          { id: 30, seatNumber: "30", isBooked: false, wc: false },
          { id: 31, seatNumber: "31", isBooked: false, wc: false },
          { id: 32, seatNumber: "32", isBooked: false, wc: false },
          { id: 33, seatNumber: "33", isBooked: false, wc: false },
        ],
      ]
      : totalSeats === "61"
        ? [
          // Row 0: Steering and first door
          [
            { id: "steering", isSteering: true },
            null,
            null,
            null,
            {
              id: 0,
              seatNumber: "0",
              isBooked: false,
              wc: false,
              isDoor: true,
              inSide: false,
            },
          ],
          // Row 1
          [
            { id: 1, seatNumber: "1", isBooked: false, wc: false },
            { id: 2, seatNumber: "2", isBooked: false, wc: false },
            null,
            { id: 3, seatNumber: "3", isBooked: false, wc: false },
            { id: 4, seatNumber: "4", isBooked: false, wc: false },
          ],
          // Row 2
          [
            { id: 5, seatNumber: "5", isBooked: false, wc: false },
            { id: 6, seatNumber: "6", isBooked: false, wc: false },
            null,
            { id: 7, seatNumber: "7", isBooked: false, wc: false },
            { id: 8, seatNumber: "8", isBooked: false, wc: false },
          ],
          // Row 3
          [
            { id: 9, seatNumber: "9", isBooked: false, wc: false },
            { id: 10, seatNumber: "10", isBooked: false, wc: false },
            null,
            { id: 11, seatNumber: "11", isBooked: false, wc: false },
            { id: 12, seatNumber: "12", isBooked: false, wc: false },
          ],
          // Row 4
          [
            { id: 13, seatNumber: "13", isBooked: false, wc: false },
            { id: 14, seatNumber: "14", isBooked: false, wc: false },
            null,
            { id: 15, seatNumber: "15", isBooked: false, wc: false },
            { id: 16, seatNumber: "16", isBooked: false, wc: false },
          ],
          // Row 5
          [
            { id: 17, seatNumber: "17", isBooked: false, wc: false },
            { id: 18, seatNumber: "18", isBooked: false, wc: false },
            null,
            { id: 19, seatNumber: "19", isBooked: false, wc: false },
            { id: 20, seatNumber: "20", isBooked: false, wc: false },
          ],
          // Row 6: WC (stacked above door)
          [
            { id: 21, seatNumber: "21", isBooked: false, wc: false },
            { id: 22, seatNumber: "22", isBooked: false, wc: false },
            null,
            null,
            { wc: true },
          ],
          // Row 7: Door (stacked below WC)
          [
            { id: 23, seatNumber: "23", isBooked: false, wc: false },
            { id: 24, seatNumber: "24", isBooked: false, wc: false },
            null,
            // null,
            { isBooked: false, wc: false, isDoor: true, inSide: true },
          ],
          // Row 8
          [
            { id: 25, seatNumber: "25", isBooked: false, wc: false },
            { id: 26, seatNumber: "26", isBooked: false, wc: false },
            null,
            { id: 27, seatNumber: "27", isBooked: false, wc: false },
            { id: 28, seatNumber: "28", isBooked: false, wc: false },
          ],
          // Row 9
          [
            { id: 29, seatNumber: "29", isBooked: false, wc: false },
            { id: 30, seatNumber: "30", isBooked: false, wc: false },
            null,
            { id: 31, seatNumber: "31", isBooked: false, wc: false },
            { id: 32, seatNumber: "32", isBooked: false, wc: false },
          ],
          // Row 10
          [
            { id: 33, seatNumber: "33", isBooked: false, wc: false },
            { id: 34, seatNumber: "34", isBooked: false, wc: false },
            null,
            { id: 35, seatNumber: "35", isBooked: false, wc: false },
            { id: 36, seatNumber: "36", isBooked: false, wc: false },
          ],
          // Row 11
          [
            { id: 37, seatNumber: "37", isBooked: false, wc: false },
            { id: 38, seatNumber: "38", isBooked: false, wc: false },
            null,
            { id: 39, seatNumber: "39", isBooked: false, wc: false },
            { id: 40, seatNumber: "40", isBooked: false, wc: false },
          ],
          // Row 12
          [
            { id: 41, seatNumber: "41", isBooked: false, wc: false },
            { id: 42, seatNumber: "42", isBooked: false, wc: false },
            null,
            { id: 43, seatNumber: "43", isBooked: false, wc: false },
            { id: 44, seatNumber: "44", isBooked: false, wc: false },
          ],
          // Row 13
          [
            { id: 45, seatNumber: "45", isBooked: false, wc: false },
            { id: 46, seatNumber: "46", isBooked: false, wc: false },
            null,
            { id: 47, seatNumber: "47", isBooked: false, wc: false },
            { id: 48, seatNumber: "48", isBooked: false, wc: false },
          ],
          // Row 14
          [
            { id: 49, seatNumber: "49", isBooked: false, wc: false },
            { id: 50, seatNumber: "50", isBooked: false, wc: false },
            null,
            { id: 51, seatNumber: "51", isBooked: false, wc: false },
            { id: 52, seatNumber: "52", isBooked: false, wc: false },
          ],
          // Row 15
          [
            { id: 53, seatNumber: "53", isBooked: false, wc: false },
            { id: 54, seatNumber: "54", isBooked: false, wc: false },
            null,
            { id: 55, seatNumber: "55", isBooked: false, wc: false },
            { id: 56, seatNumber: "56", isBooked: false, wc: false },
          ],
          // Row 16 (last row, 4 seats)
          [
            { id: 57, seatNumber: "57", isBooked: false, wc: false },
            { id: 58, seatNumber: "58", isBooked: false, wc: false },
            { id: 59, seatNumber: "59", isBooked: false, wc: false },
            { id: 60, seatNumber: "60", isBooked: false, wc: false },
            { id: 61, seatNumber: "61", isBooked: false, wc: false },
          ],
        ]
        : [
          [
            { id: "steering", isSteering: true },
            null,
            null,
            {
              id: 0,
              seatNumber: "0",
              isBooked: false,
              wc: false,
              isDoor: true,
              inSide: true,
            },
          ],
          [
            { id: 1, seatNumber: "1", isBooked: false, wc: false },
            { id: 2, seatNumber: "2", isBooked: false, wc: false },
            null,
            { id: 3, seatNumber: "3", isBooked: false, wc: false },
            { id: 4, seatNumber: "4", isBooked: false, wc: false },
          ],
          [
            { id: 5, seatNumber: "5", isBooked: false, wc: false },
            { id: 6, seatNumber: "6", isBooked: false, wc: false },
            null,
            { id: 7, seatNumber: "7", isBooked: false, wc: false },
            { id: 8, seatNumber: "8", isBooked: false, wc: false },
          ],
          [
            { id: 9, seatNumber: "9", isBooked: false, wc: false },
            { id: 10, seatNumber: "10", isBooked: false, wc: false },
            null,
            { id: 11, seatNumber: "11", isBooked: false, wc: false },
            { id: 12, seatNumber: "12", isBooked: false, wc: false },
          ],
          [
            { id: 13, seatNumber: "13", isBooked: false, wc: false },
            { id: 14, seatNumber: "14", isBooked: false, wc: false },
            null,
            { id: 15, seatNumber: "15", isBooked: false, wc: false },
            { id: 16, seatNumber: "16", isBooked: false, wc: false },
          ],
          [
            { id: 17, seatNumber: "17", isBooked: false, wc: false },
            { id: 18, seatNumber: "18", isBooked: false, wc: false },
            null,
            { id: 19, seatNumber: "19", isBooked: false, wc: false },
            { id: 20, seatNumber: "20", isBooked: false, wc: false },
          ],
          [
            { id: 21, seatNumber: "21", isBooked: false, wc: false },
            { id: 22, seatNumber: "22", isBooked: false, wc: false },
            null,
            null,
            { wc: true },
          ],
          [
            { id: 23, seatNumber: "23", isBooked: false, wc: false },
            { id: 24, seatNumber: "24", isBooked: false, wc: false },
            null,
            null,
            { isBooked: false, wc: false, isDoor: true, inSide: false },
          ],
          [
            { id: 25, seatNumber: "25", isBooked: false, wc: false },
            { id: 26, seatNumber: "26", isBooked: false, wc: false },
            null,
            { id: 27, seatNumber: "27", isBooked: false, wc: false },
            { id: 28, seatNumber: "28", isBooked: false, wc: false },
          ],
          [
            { id: 29, seatNumber: "29", isBooked: false, wc: false },
            { id: 30, seatNumber: "30", isBooked: false, wc: false },
            { id: 31, seatNumber: "31", isBooked: false, wc: false },
            { id: 32, seatNumber: "32", isBooked: false, wc: false },
            { id: 33, seatNumber: "33", isBooked: false, wc: false },
          ],
        ];

  const seatMap = new Map();

  seatlayout?.flat().forEach((seat) => {
    if (seat && typeof seat === "object" && seat.seatName) {
      seatMap.set(seat.seatName, seat);
    }
  });

  // Step 2: Merge into custom layout
  const mergedSeatLayout = customSeatLayout.map((row) =>
    row.map((seat) => {
      if (seat && seat.seatNumber) {
        const apiSeat = seatMap.get(seat.seatNumber);

        let updatedSeat = { ...seat };

        // Merge API seat data if found
        if (apiSeat) {
          updatedSeat = { ...updatedSeat, ...normalizeSeatFlags(apiSeat) };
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
          {row.map((item, colIndex) => (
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
                      height: "60px",
                      width: "60px",
                      display: "block",
                      transition: "all 0.4s ease 0s",
                      marginRight: "10px",
                    }}
                  />
                  {/* <p
                                        style={{
                                            padding: "0px",
                                            margin: "0px",
                                            position: "absolute",
                                            left: "45%",
                                            top: "50%",
                                            textTransform: "uppercase",
                                            transform: "translate(-50%, -50%)",
                                            transition: "all 0.4s ease 0s",
                                            fontSize: "13px",
                                            color: "rgb(68, 68, 68)",
                                            fontWeight: "700",
                                        }}
                                    >
                                        {item?.inSide ? "Door" : "Down"}
                                    </p> */}
                </div>
              ) : item?.wc === true ? (
                <>
                  <img src={wc} alt={alt("seat_alt_wc", "WC")} />
                </>
              ) : item?.seatNumber ? (
                item?.isBlocked ? (
                  <>
                    <img src={blockedSeat} alt={alt("seat_alt_blocked", "Blocked seat")} />
                    {/* <p>{item?.seatNumber}</p> */}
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
                    data-seat-classname={item.seatClassName} // Add this line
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
          ))}
        </SeatUl>
      ))}
    </SeatWrapper>
  );
};

export default TwoByTwoTTLayout;
