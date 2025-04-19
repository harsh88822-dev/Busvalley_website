import moment from "moment";
import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Buffer } from "buffer";
import { useHistory } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";
import Ul from "../../../bootstrap/Ul";
import { isRegurnDateValid } from "../../../helpers";
import languageData from "../../../lib/lang.config.json";
import { addBusName, addError } from "../../../redux/action/busAction";
import BoardingAndDropping from "../BoardingAndDropping/index.jsx";
import BusSeatMap from "../BusSeatMap/index.jsx";
import SelectedBoardingAndDropping from "../SelectedBoardingAndDropping/index.jsx";
import {
  Amount,
  BookingBtn,
  BusSeatWrapper,
  FareDetails,
  FareHeader,
  PriceItem,
  SeatNo,
  TaxText,
} from "./BustSeat.styles.js";

const BusSeat = ({ tripData }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [boardingInfromation, setBoardingInfromation] = useState({
    time: "",
    detail: "",
    standName: "",
    stand_id: "",
  });

  const [droppingInformation, setDroppingInformation] = useState({
    time: "",
    detail: "",
    standName: "",
    stand_id: "",
  });

  const [totalSelectSeat, setTotalSelectSeat] = useState("");
  const [childrenSelectSeat, setChildrenSelectSeat] = useState("");
  const [adultSelectSeat, setAdultSelectSeat] = useState(totalSelectSeat);
  const [specialSelectSeat, setSpecialSelectSeat] = useState("");
  const [selectedSeatNumbers, setSelectedSeatNumbers] = useState([]);
  const [totalSeats, setTotalSeats] = useState("");
  const history = useHistory();
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState(false);
  const [searchData, setSearchData] = useState(null);
  const [selectSeatClass, setSelectSeatClass] = useState([]);
  const [seatSummary, setSeatSummary] = useState({
    summary: {},
    grandTotal: 0,
  });

  const seatClassParsed = JSON.parse(tripData?.seatclass);
  console.log(selectSeatClass, "selectSeatClass");

  useEffect(() => {
    const computeSeatSummary = () => {
      const classMap = selectSeatClass.reduce((acc, cls) => {
        acc[cls.id] = cls.name;
        return acc;
      }, {});

      const summary = {};
      let grandTotal = 0;

      seatClassParsed.forEach(({ seatClass, seatNo, fare }) => {
        const className = classMap[seatClass] || "Adult Class";
        if (!summary[className]) {
          summary[className] = {
            totalSeats: 0,
            pricePerSeat: fare,
            totalAmount: 0,
            "Total Selected Seats": 0,
          };
        }
        summary[className].totalSeats += seatNo.length;
        summary[className].totalAmount += seatNo.length * fare;
      });

      const assignedSeats = new Map();
      seatClassParsed.forEach(({ seatClass, seatNo }) => {
        seatNo?.forEach((seat) => assignedSeats.set(seat, seatClass));
      });

      const allSeats = Array.from({ length: 10 }, (_, i) => (i + 1).toString());
      const unassignedSeats = allSeats.filter(
        (seat) => !assignedSeats.has(seat)
      );

      if (unassignedSeats.length > 0) {
        if (!summary["Adult Class"]) {
          summary["Adult Class"] = {
            totalSeats: 0,
            pricePerSeat: tripData.adult_fair,
            totalAmount: 0,
            "Total Selected Seats": 0,
          };
        }
        summary["Adult Class"].totalSeats += unassignedSeats.length;
        summary["Adult Class"].totalAmount +=
          unassignedSeats.length * tripData.adult_fair;
      }

      selectedSeatNumbers.forEach(({ seatNumber }) => {
        const seatClassId = assignedSeats.get(seatNumber);
        const className = seatClassId ? classMap[seatClassId] : "Adult Class";
        if (summary[className]) {
          summary[className]["Total Selected Seats"] += 1;
        }
      });

      Object.keys(summary).forEach((className) => {
        const classSummary = summary[className];
        grandTotal +=
          classSummary["Total Selected Seats"] * classSummary.pricePerSeat;
      });

      setSeatSummary({ summary, grandTotal }); // <-- Update state
    };

    computeSeatSummary();
  }, [selectSeatClass, seatClassParsed, selectedSeatNumbers, tripData]);

  useEffect(() => {
    setTotalSeats(
      Number(childrenSelectSeat) +
        Number(adultSelectSeat) +
        Number(specialSelectSeat)
    );
  }, [childrenSelectSeat, adultSelectSeat, specialSelectSeat]);

  useEffect(() => {
    setSearchData(JSON.parse(localStorage.getItem("searchInfo")));
  }, []);

  useEffect(() => {
    fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/triplist/classname/${tripData?.tripid}`
    )
      .then((res) => res.json())
      .then((data) => setSelectSeatClass(data.data));
  }, [tripData?.tripid]);

  const busDetails = {
    totalSelectSeat,
    setTotalSelectSeat,
    childrenSelectSeat,
    setChildrenSelectSeat,
    adultSelectSeat,
    setAdultSelectSeat,
    specialSelectSeat,
    setSpecialSelectSeat,
  };

  const totalPrice = () => {
    return (
      childrenSelectSeat * tripData.child_fair +
      adultSelectSeat * tripData.adult_fair +
      specialSelectSeat * tripData.special_fair
    );
  };

  const saveSeatBookingInfo = async (bookingInfo) => {
    if (
      (!isRegurnDateValid(searchData?.returnDate) &&
        moment(searchData?.journeydate).isBefore(searchData?.returnDate)) ||
      moment(searchData?.journeydate).isSame(searchData?.returnDate)
    ) {
      const formData = new FormData();
      formData.append("pick_location_id", searchData?.dropLocation);
      formData.append("drop_location_id", searchData?.pickLocation);
      formData.append("journeydate", searchData?.returnDate);

      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/triplist`,
        {
          method: "POST",
          body: formData,
        }
      );
      const result = await response.json();

      if (result?.status === "success") {
        dispatch(addBusName(result.data));
      } else if (result?.status === "failed") {
        dispatch(addError(result));
      }

      const searchInfo = {
        dropLocation: searchData.pickLocation,
        journeydate: searchData?.returnDate,
        pickLocation: searchData.dropLocation,
        returnDate: searchData?.journeydate,
      };

      const returnFirstJourneyInfo = {
        dropLocation: searchData.dropLocation,
        pickLocation: searchData.pickLocation,
        journeydate: searchData?.journeydate,
        returnDate: searchData?.returnDate,
      };

      localStorage.setItem("searchInfo", JSON.stringify(searchInfo));
      localStorage.setItem(
        "returnFirstJourneyInfo",
        JSON.stringify(returnFirstJourneyInfo)
      );

      localStorage.setItem(
        "journeyInfo",
        JSON.stringify({
          ...bookingInfo,
          journeydate: searchData?.journeydate,
          returnDate: searchData?.returnDate,
          isRoundTrip: true,
        })
      );
    } else {
      localStorage.setItem(
        "bookingInfo",
        JSON.stringify({ ...bookingInfo, isRoundTrip: false })
      );
      history.push("/checkout");
    }
  };

  const handleBooking = async () => {
    setLoading(true);

    const res = await axios.get("https://geolocation-db.com/json/");
    const ticket_token = new Buffer(res.data.IPv4).toString("base64");

    var formdata = new FormData();
    formdata.append("subtrip_id", tripData.subtripId);
    formdata.append("ticket_token", ticket_token);
    formdata.append(
      "seat_names",
      selectedSeatNumbers?.map((seat) => seat.seatNumber).join(",")
    );
    formdata.append("journey_date", searchData?.journeydate);

    const checkseats = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/checkseats`,
      {
        method: "POST",
        body: formdata,
      }
    );

    const result = await checkseats.json();

    if (result.status == "success") {
      if (String(totalSelectSeat) === "0") {
        toast.error("Please select seat first");
        setLoading(false);
        return;
      } else if (Number(totalSelectSeat) !== Number(totalSeats)) {
        toast.error("selected seat and total seat must be equal");
        setLoading(false);
        return;
      } else if (childrenSelectSeat > tripData.child_seat) {
        toast.error(
          `For children, only ${tripData.child_seat} seats are available`
        );
        setLoading(false);
        return;
      } else if (specialSelectSeat > tripData.special_seat) {
        toast.error(`Only ${tripData.special_seat} seats are available`);
        setLoading(false);
        return;
      } else if (!boardingInfromation.stand_id) {
        toast.error("Please select boarding point");
        setLoading(false);
        return;
      } else if (!droppingInformation.stand_id) {
        toast.error("Please select dropping point");
        setLoading(false);
        return;
      } else if (totalSeats > webSettingData?.max_ticket) {
        toast.error(
          `Your total seats are ${totalSeats}. You may add only 4 seats at a time.`
        );
        setLoading(false);
        return;
      }

      const bookingInfo = {
        trip_id: tripData.trip_id,
        subtripId: tripData.subtripId,
        pickstand: boardingInfromation.stand_id,
        dropstand: droppingInformation.stand_id,
        totalprice: String(totalPrice()),
        grandtotal: String(totalPrice()),
        aseat: String(adultSelectSeat),
        cseat: String(childrenSelectSeat),
        spseat: String(specialSelectSeat),
        vehicle_id: tripData.vehicle_id,
        seatnumbers: selectedSeatNumbers
          ?.map((seat) => seat.seatNumber)
          .join(","),
        totalseat: totalSeats,
      };

      saveSeatBookingInfo(bookingInfo);
    } else {
      toast.error(result.message);
    }
  };

  console.log(seatSummary, "seatSummary");
  return (
    <BusSeatWrapper>
      <BusSeatMap
        tripData={tripData}
        busDetails={busDetails}
        selectedSeatNumbers={selectedSeatNumbers}
        setSelectedSeatNumbers={setSelectedSeatNumbers}
        seatSummary={seatSummary}
        setSeatSummary={setSeatSummary} // <-- Pass setSeatSummary down
      />
      <div>
        <BoardingAndDropping
          id={tripData?.id}
          tripId={tripData?.trip_id}
          setBoardingInfromation={setBoardingInfromation}
          setDroppingInformation={setDroppingInformation}
        />

        <SelectedBoardingAndDropping
          boardingInfromation={boardingInfromation}
          droppingInformation={droppingInformation}
        />

        {selectedSeatNumbers?.length > 0 && (
          <SeatNo>
            <div>Seat No</div>
            <div>
              {selectedSeatNumbers.map((seat) => `${seat.seatNumber}, `)}
            </div>
          </SeatNo>
        )}

        <FareDetails>
          <FareHeader>
            {
              languageData?.booking_page_fare_details_title[
                webSettingData?.language
              ]
            }
          </FareHeader>

          {Object.keys(seatSummary.summary).map((className) => {
            const summary = seatSummary.summary[className];
            return (
              <div key={className}>
                <PriceItem>
                  <div>{className}</div>
                  <div>
                    {`${webSettingData?.currency_code} `}
                    {summary["Total Selected Seats"] * summary.pricePerSeat}
                  </div>
                </PriceItem>
              </div>
            );
          })}

          <PriceItem>
            <Amount>
              {
                languageData?.booing_page_total_ammount_title[
                  webSettingData?.language
                ]
              }
            </Amount>
            <Amount>
              {`${webSettingData?.currency_code} `}
              {seatSummary.grandTotal} {/* Displaying the grand total */}
            </Amount>
          </PriceItem>
        </FareDetails>

        <TaxText>
          {languageData?.booking_page_tax_message[webSettingData?.language]}
        </TaxText>

        <BookingBtn
          onClick={(e) => handleBooking()}
          disabled={isLoading}
          btnbgcolor={webSettingData?.buttoncolor}
          btnbghvcolor={webSettingData?.buttoncolorhover}
          btntextcolor={webSettingData?.buttontextcolor}
        >
          {
            languageData?.booking_page_Proccess_to_book_btn[
              webSettingData?.language
            ]
          }
        </BookingBtn>
      </div>
    </BusSeatWrapper>
  );
};

export default BusSeat;
