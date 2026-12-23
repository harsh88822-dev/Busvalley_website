/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";
import ReactSelect from "react-select";
import { toast } from "react-toastify";
import TextField from "../../../bootstrap/TextField";
// import languageData from "../../../lib/lang.config.json";
import { CountrySelect } from "../../../pages/Signup/Signup.styles";
import { ticketTracking } from "../../../redux/action/busAction";
import { PaymentHelper } from "../PaymentGateway/PaymentHelper";
import ReturnTravellerInformation from "../ReturnTravellerInformation";
import SingleTravellerInformation from "../SingleTravellerInformation";
import ThemeSelect from "../ThemeSelect";
import { useRTLContext } from "../../RTLProvider";
import localLanguageData from "../../../lib/lang.config.json";
import { fetchPayMethods } from "../../../services/passengerWalletApi";
import {
  isWalletPayMethodRow,
  normalizeWalletPayMethod,
} from "../../../helpers/walletPayMethod";
import {
  FirstNameAndNid,
  Nid,
  Passenger,
  Select,
  UserContactWrapper,
} from "../SingleTravellerInformation/singleTravellerInformation.styles";
import {
  Address,
  CityAndZip,
  Country,
  InformationHeader,
  TravelarInformation,
} from "./TravellerInformation.styles.js";

const TravellerInformation = ({
  passengerInformation,
  setPassengerInformation,
  values,
  setValues,
  handleChange,
  isRegesteredUser,
  discountValue,
  setDiscountValue,
  returnAmmount,
  regularAmmount,
  subTripid,
  setLoading,
  token,
  paymentStutas,
  setPaymentStutas,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const fareSummery = useSelector((state) => state.busLists?.fareSummery);
  const languageData = localLanguageData;
  const currentLanguageData = localLanguageData;
  const [countryName, setCountryName] = useState([]);
  const [searchInfo, setSearchInfo] = useState(null);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [paymentGateway, setpaymentGateway] = useState("");
  const [geideaShow, setGeideaShow] = useState(false);
  const [extraPassengers, setExtraPassengers] = useState({});
  const [roundTripPassengers, setRoundTripPassengers] = useState({});
  const [journeyInfo, setJourneyInfo] = useState({});
  const [returnSearchInfo, setReturnSearchInfo] = useState({});
  const [returnFirstJourneyInfo, setReturnFirstJourneyInfo] = useState({});
  const history = useHistory();
  const [isChecked, setIsChecked] = useState(false);
  const [paypalShow, setPaypalShow] = useState(false);
  const [paystackShow, setPaystacklShow] = useState(false);
  const [paytmShow, setPaytmShow] = useState(false);
  const [razorpayShow, setRazorpayShow] = useState(false);
  const [sslcommerz, setSslcommerz] = useState(false);
  const [journeyInfoTax, setJourneyInfoTax] = useState(null);
  const [bookingInfoTax, setBookingInfoTax] = useState(null);
  const [singlePaymentGateway, setSinglePaymentGateway] = useState(null);
  const [paymentGatewayNumber, setPaymentGatewayNumber] = useState(null);
  const exceptThisSymbols = ["e", "E", "+", "-", "."];

  const dispatch = useDispatch();

  const handleOnChange = () => {
    setIsChecked(!isChecked);
  };
  useEffect(() => {
    countryName?.find((item, index) => {
      if (item?.id == webSettingData?.country) {
        setPassengerInformation({
          ...passengerInformation,
          country_id: item?.id,
        });
      }
    });
  }, [countryName]);

  const handleCountryChange = (e) => {
    const { name, value } = e.target;
    setPassengerInformation({
      ...passengerInformation,
      [name]: value,
    });
  };

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/countries`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];
        setCountryName(list);
      })
      .catch((error) => {
        console.error("Error loading countries:", error);
        setCountryName([]);
      });
  }, []);

  useEffect(() => {
    const loadPaymethods = async () => {
      const token = localStorage.getItem("token") || "";
      let lastError = null;

      for (let attempt = 1; attempt <= 3; attempt += 1) {
        try {
          const methods = await fetchPayMethods(token);
          setSinglePaymentGateway(Array.isArray(methods) ? methods : []);
          return;
        } catch (error) {
          lastError = error;
          if (attempt < 3) {
            await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
          }
        }
      }

      console.error("Failed to load paymethods:", lastError);
      setSinglePaymentGateway([]);
    };

    loadPaymethods();
  }, []);

  useEffect(() => {
    if (!Array.isArray(singlePaymentGateway) || !paymentGateway) {
      setPaymentGatewayNumber(null);
      return;
    }
    const result = singlePaymentGateway.find(
      (item) => item?.name === paymentGateway
    );
    const walletRow = isWalletPayMethodRow(result)
      ? normalizeWalletPayMethod(result)
      : null;
    if (walletRow && walletRow.available === false) {
      setPaymentGatewayNumber(null);
      return;
    }
    setPaymentGatewayNumber(result?.id || null);
  }, [singlePaymentGateway, paymentGateway]);

  const getCountry = () =>
    countryName.findIndex(
      (country) =>
        String(country.id) === String(passengerInformation?.country_id)
    );

  useEffect(() => {
    setSearchInfo(JSON.parse(localStorage.getItem("searchInfo")));
    setBookingInfo(JSON.parse(localStorage.getItem("bookingInfo")));
    setJourneyInfo(JSON.parse(localStorage.getItem("journeyInfo")));
    setReturnSearchInfo(JSON.parse(localStorage.getItem("returnSearchInfo")));
    setReturnFirstJourneyInfo(
      JSON.parse(localStorage.getItem("returnFirstJourneyInfo"))
    );

    setJourneyInfoTax(JSON.parse(localStorage.getItem("journeyInfoTax")));
    setBookingInfoTax(JSON.parse(localStorage.getItem("bookingInfoTax")));
  }, [passengerInformation]);

  useEffect(() => {
    let extraPassengers = [],
      roundTripPassengers = [];

    if (journeyInfo?.isRoundTrip && bookingInfo?.totalseat > 1) {
      for (let i = 0; i < bookingInfo?.totalseat; i++) {
        roundTripPassengers.push({});
      }

      for (let i = 0; i < journeyInfo?.totalseat; i++) {
        extraPassengers.push({});
      }

      setExtraPassengers(extraPassengers);
      setRoundTripPassengers(roundTripPassengers);
    } else {
      for (let i = 0; i < bookingInfo?.totalseat; i++) {
        extraPassengers.push({});
      }
      setExtraPassengers(extraPassengers);
    }
  }, [bookingInfo]);

  let countries = [];
  if (Array.isArray(countryName)) {
    countryName.forEach((item) =>
      countries.push({
        value: item.nicename,
        label: item.nicename,
        id: item.id,
      })
    );
  }

  const handleCountry = (selectOption) => {
    setPassengerInformation({
      ...passengerInformation,
      country_id: selectOption.id,
    });
  };

  const showExtraPassengersFields = () => {
    if (
      extraPassengers.length > 1 &&
      extraPassengers.length < webSettingData?.max_ticket + 1
    ) {
      return extraPassengers.slice(1).map((passenger, index) => (
        <div key={index}>
          <br />
          <SingleTravellerInformation
            passengerIndex={index + 2}
            values={values}
            handleChange={handleChange}
          />
        </div>
      ));
    }
  };

  const showExtraRoundTripPassengers = () => {
    if (
      roundTripPassengers.length > 1 &&
      roundTripPassengers.length < webSettingData?.max_ticket + 1
    ) {
      return roundTripPassengers.slice(1).map((passenger, index) => (
        <div key={index}>
          <br />
          <SingleTravellerInformation
            passengerIndex={index + 2}
            values={values}
            handleChange={handleChange}
          />
        </div>
      ));
    }
  };

  const showReturnPassengersFields = () => {
    if (
      roundTripPassengers.length > 1 &&
      roundTripPassengers.length < webSettingData?.max_ticket + 1
    ) {
      return roundTripPassengers.slice(1).map((passenger, index) => (
        <div key={index}>
          <br />
          <ReturnTravellerInformation
            passengerIndex={index + 2}
            values={values}
            handleChange={handleChange}
          />
        </div>
      ));
    }
  };

  const allBookingInformation = {
    totalprice: fareSummery?.grandTotal,
    passengerInformation: {
      ...passengerInformation,
    },
    values: values,
    setValues: setValues,
    paymentStutas: paymentStutas,
    paymentGateway: paymentGatewayNumber,
    fareSummry: fareSummery,
    searchInfo: searchInfo,
    bookingInfo: bookingInfo,
    journeyInfo: journeyInfo,
    returnSearchInfo: returnSearchInfo,
    returnFirstJourneyInfo: returnFirstJourneyInfo,
    returnAmmount: returnAmmount,
    regularAmmount: regularAmmount,
    discountValue: discountValue?.discount,
    subTripid: subTripid,
    journeyInfoTax: journeyInfoTax,
    bookingInfoTax: bookingInfoTax,
    token: token,
    // Commented out fields from payload:
    // id_number: passengerInformation?.id_number,
    // id_type: passengerInformation?.id_type,
    // zip_code: passengerInformation?.zip_code,
    // city: passengerInformation?.city,
    // address: passengerInformation?.address,
  };

  const handleTicketTracking = async (id) => {
    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/bookingid/${id}`
    );
    const result = await response.json();

    if (result?.status === "success") {
      dispatch(ticketTracking(result?.data));
      history.push("/ticket-traking");
      toast.success(
        currentLanguageData?.common_success_message?.[webSettingData?.language || "en"] || "Success"
      );
    }
  };

  const handleSubmitPayment = async (paymentStutas) => {
    if (paymentStutas === "Pay Latter") {
      setLoading(true);
      PaymentHelper(allBookingInformation, dispatch)
        .then((res) => {
          setLoading(false);
          handleTicketTracking(res?.data?.booking_id);
        })
        .catch((err) => console.log(err));
    } else if (!paymentGateway) {
      toast.error(
        currentLanguageData?.payment_select_gateway_required?.[webSettingData?.language || "en"] ||
          "Select payment gateway"
      );
      return;
    } else if (paymentGateway === "paypal") {
      setPaypalShow(true);
      setPaystacklShow(false);
      setPaytmShow(false);
      setRazorpayShow(false);
      setSslcommerz(false);
      setGeideaShow(false);
    } else if (paymentGateway === "paystack") {
      setPaystacklShow(true);
      setPaypalShow(false);
      setPaytmShow(false);
      setRazorpayShow(false);
      setSslcommerz(false);
      setGeideaShow(false);
    } else if (paymentGateway === "paytm") {
      setRazorpayShow(false);
      setPaytmShow(true);
      setPaypalShow(false);
      setPaystacklShow(false);
      setSslcommerz(false);
      setGeideaShow(false);
    } else if (paymentGateway === "razorpay") {
      setRazorpayShow(true);
      setPaytmShow(false);
      setPaypalShow(false);
      setPaystacklShow(false);
      setSslcommerz(false);
      setGeideaShow(false);
    } else if (paymentGateway === "sslcommerz") {
      setSslcommerz(true);
      setRazorpayShow(false);
      setPaytmShow(false);
      setPaypalShow(false);
      setPaystacklShow(false);
      setGeideaShow(false);
    } else if (paymentGateway === "geidea") {
      setGeideaShow(true);
      setSslcommerz(false);
      setRazorpayShow(false);
      setPaytmShow(false);
      setPaypalShow(false);
      setPaystacklShow(false);
    }
  };

  return (
    <TravelarInformation isRTL={isRTL}>
      <InformationHeader isRTL={isRTL}>
        {languageData?.checkout_page_title[webSettingData?.language]}
      </InformationHeader>

      <Passenger isRTL={isRTL}>
        <label htmlFor="name">
          {
            languageData?.checkout_page_passenger_title[
              webSettingData?.language
            ]
          }
          <samp style={{ color: "red" }}>
            {" "}
            <b>*</b>
          </samp>
        </label>
        <UserContactWrapper isRTL={isRTL}>
          <FirstNameAndNid isRTL={isRTL}>
            <ThemeSelect
              compact
              name="gender"
              id="gender"
              isRTL={isRTL}
              themeColor={webSettingData?.buttoncolor || "#1e40af"}
              value={passengerInformation?.gender || "Mr"}
              onChange={(next) =>
                setPassengerInformation({
                  ...passengerInformation,
                  gender: next,
                })
              }
              options={[
                {
                  value: "Mr",
                  label: currentLanguageData?.checkout_page_gender_mr?.[webSettingData?.language || "en"] || "Mr",
                },
                {
                  value: "Ms",
                  label: currentLanguageData?.checkout_page_gender_ms?.[webSettingData?.language || "en"] || "Ms",
                },
              ]}
            />

            <TextField
              id={`name`}
              name={`name`}
              type="text"
              placeholder={
                currentLanguageData?.checkout_page_passenger_input_text?.[
                  webSettingData?.language || "en"
                ] || "First Name"
              }
              value={passengerInformation?.first_name}
              onChange={(e) =>
                setPassengerInformation({
                  ...passengerInformation,
                  first_name: e.target.value,
                })
              }
              autoComplete="nope"
            />
          </FirstNameAndNid>
          <TextField
            type="text"
            placeholder={
              currentLanguageData?.checkout_page_passenger_last_name_input_text?.[
                webSettingData?.language || "en"
              ] || "Last Name"
            }
            name={`surName`}
            value={passengerInformation?.last_name}
            onChange={(e) =>
              setPassengerInformation({
                ...passengerInformation,
                last_name: e.target.value,
              })
            }
            autoComplete="nope"
          />
        </UserContactWrapper>
      </Passenger>
      {/* end passenger */}

      {/* Commented out NID section
      <Nid>
        <label htmlFor={`nid`}>
          {languageData?.checkout_page_nid_title[webSettingData?.language]}
        </label>
        <FirstNameAndNid>
          <Select
            name={`id_type`}
            id={`id_type`}
            onChange={(e) =>
              setPassengerInformation({
                ...passengerInformation,
                id_type: e.target.value,
              })
            }
          >
            <option value="Nid">
              {languageData?.checkout_id_type_nid?.[webSettingData?.language || "en"] || "NID"}
            </option>
            <option value="Passport">
              {languageData?.checkout_id_type_passport?.[webSettingData?.language || "en"] || "Passport"}
            </option>
          </Select>
          <TextField
            id={`nid`}
            name={`passPort`}
            type="text"
            placeholder={
              languageData?.checkout_page_nid_input_text[
                webSettingData?.language
              ]
            }
            value={passengerInformation?.id_number}
            onChange={(e) =>
              setPassengerInformation({
                ...passengerInformation,
                id_number: e.target.value,
              })
            }
          />
        </FirstNameAndNid>
      </Nid>
      */}

      {/* Commented out Zip Code and City section
      {!isRegesteredUser && (
              <Address isRTL={isRTL}>
        <label htmlFor="zip">
          {languageData?.checkout_page_zip_title[webSettingData?.language]}
        </label>
          <CityAndZip>
            <TextField
              id="zip"
              type="number"
              onKeyDown={(e) =>
                exceptThisSymbols.includes(e.key) && e.preventDefault()
              }
              placeholder={
                languageData?.checkout_page_zip_input_text[
                  webSettingData?.language
                ]
              }
              name="zip_code"
              value={passengerInformation?.zip_code}
              onChange={(e) =>
                setPassengerInformation({
                  ...passengerInformation,
                  zip_code: e.target.value,
                })
              }
            />

            <TextField
              type="text"
              placeholder={
                languageData?.checkout_page_city_input_text[
                  webSettingData?.language
                ]
              }
              name="city"
              value={passengerInformation?.city}
              onChange={(e) =>
                setPassengerInformation({
                  ...passengerInformation,
                  city: e.target.value,
                })
              }
            />
          </CityAndZip>
        </Address>
      )}
      */}

      {/* Commented out Address section
      <Address>
        <label htmlFor="address">
          {languageData?.checkout_page_address_title[webSettingData?.language]}
        </label>
        <TextField
          id="address"
          type="text"
          placeholder={
            languageData?.checkout_page_address_input_text[
              webSettingData?.language
            ]
          }
          name="address"
          value={passengerInformation?.address}
          onChange={(e) =>
            setPassengerInformation({
              ...passengerInformation,
              address: e.target.value,
            })
          }
        />
      </Address>
      */}
      {/* end Address */}

      {showExtraPassengersFields()}
      {roundTripPassengers.length > 1 && (
        <InformationHeader>
          {currentLanguageData?.checkout_return_information_header?.[webSettingData?.language || "en"] || "Return Information"}
        </InformationHeader>
      )}

      {showReturnPassengersFields()}

      {/* Payment component removed - payment methods will be handled elsewhere */}
    </TravelarInformation>
  );
};

export default TravellerInformation;

// *1100*14#
