import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import languageData from "../../../lib/lang.config.json";
import { InputArea, InputHeader, SingleInput } from "./SeatCount.styles.js";

const SeatCount = ({
  totalSelectSeat,
  setTotalSelectSeat,
  selectSeatClass,
  seatSummary,
  setSeatSummary,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [bookingData, setBookingData] = useState(null);

  useEffect(() => {
    const bookingInfo = JSON.parse(localStorage.getItem("bookingInfo"));
    setBookingData(bookingInfo);
  }, []);

  const handleSeatChange = (className, value) => {
    if (value < 0) return;

    setSeatSummary((prevSummary) => {
      let updatedSummary = { ...prevSummary.summary };

      if (!updatedSummary[className]) {
        updatedSummary[className] = {
          totalSeats: 0,
          pricePerSeat: 0,
          totalAmount: 0,
          "Total Selected Seats": 0,
        };
      }

      let totalSeatsUsed = Object.values(updatedSummary).reduce(
        (acc, cls) => acc + Number(cls["Total Selected Seats"] || 0),
        0
      );

      if (
        value >
        totalSelectSeat -
          totalSeatsUsed +
          (updatedSummary[className]["Total Selected Seats"] || 0)
      ) {
        toast.error(`You can't select more than available seats.`);
        return prevSummary;
      }

      updatedSummary[className]["Total Selected Seats"] = Number(value);

      let newGrandTotal = Object.keys(updatedSummary).reduce((total, key) => {
        return (
          total +
          updatedSummary[key]["Total Selected Seats"] *
            updatedSummary[key].pricePerSeat
        );
      }, 0);

      return { summary: updatedSummary, grandTotal: newGrandTotal };
    });
  };

  return (
    <>
      <InputArea>
        {Object.entries(seatSummary?.summary || {}).map(
          ([className, details]) => (
            <div key={className}>
              <InputHeader htmlFor={className}>{className}</InputHeader>
              <SingleInput
                id={className}
                type="number"
                min={0}
                max={details.totalSeats || 0}
                value={details["Total Selected Seats"] || 0}
                // onChange={(e) => handleSeatChange(className, e.target.value)}
                placeholder="0"
              />
            </div>
          )
        )}
      </InputArea>
    </>
  );
};

export default SeatCount;
