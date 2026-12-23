import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useHistory } from "react-router";
import TextField from "../../../bootstrap/TextField/index.jsx";
import languageData from "../../../lib/lang.config.json";
import { useRTLContext } from "../../RTLProvider";
import ThemeSelect from "../ThemeSelect";
import {
  ContactInputWrapper,
  ContactText,
  ContactWrapper,
  LoginText,
  LoginWrapper,
  Select,
  UserContactWrapper,
} from "./Contact.styles.js";

const Contact = ({
  setPassengerInformation,
  passengerInformation,
  values,
  setValues,
  handleChange,
  setRegesteredUser,
  token,
  paymentStutas,
  setPaymentStutas,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const [isDisabled, setIsDisabled] = useState(false);
  const [userProfileInfo, setUserProfileInfo] = useState({});
  const [countryName, setCountryName] = useState([]);
  const exceptThisSymbols = ["e", "E", "+", "-", "."];
  
  // Validation states
  const [emailError, setEmailError] = useState("");
  const [mobileError, setMobileError] = useState("");

  const history = useHistory();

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
    // Check if user is logged in - only disable fields if user has token AND valid profile info
    const hasToken = !!token;
    const hasUserProfile = userProfileInfo && Object.keys(userProfileInfo).length > 0 && userProfileInfo.login_email;
    
    // Fields should be disabled ONLY if user is logged in (has token AND has profile)
    // If user is NOT logged in, fields should be ENABLED
    setIsDisabled(hasToken && hasUserProfile);
  }, [userProfileInfo, token]);

  useEffect(() => {
    // Only set userProfileInfo if token exists (user is logged in)
    if (token) {
      const profileInfo = JSON.parse(localStorage.getItem("userProfileInfo") || "null");
      setUserProfileInfo(profileInfo || {});
    } else {
      // If no token, clear userProfileInfo to ensure fields are enabled
      setUserProfileInfo({});
    }
  }, [token]); // Only re-check when token changes, not on every passengerInformation change

  const handleLogin = async () => {
    history.push({
      pathname: "/login",
      state: {
        update: true,
      },
    });
  };

  // Email validation function
  const validateEmail = (email) => {
    if (!email) {
      setEmailError("");
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError(
        languageData?.checkout_email_invalid?.[webSettingData?.language || "en"] ||
          "Please enter a valid email address (e.g., example@email.com)"
      );
    } else {
      setEmailError("");
    }
  };

  // Mobile validation function
  const validateMobile = (mobile) => {
    if (!mobile) {
      setMobileError("");
      return;
    }
    
    // Check if mobile starts with 0
    if (!mobile.startsWith("0")) {
      setMobileError(
        languageData?.signup_mobile_start_zero_error?.[
          webSettingData?.language || "en"
        ] || "Mobile number must start with 0"
      );
      return;
    }
    
    // Check if mobile has exactly 11 digits
    if (mobile.length !== 11) {
      setMobileError(
        languageData?.signup_mobile_11_digits_error?.[
          webSettingData?.language || "en"
        ] || "Mobile number must be 11 digits"
      );
    } else {
      setMobileError("");
    }
  };

  // Handle email change with validation
  const handleEmailChange = (e) => {
    const email = e.target.value;
    setPassengerInformation({
      ...passengerInformation,
      login_email: email,
    });
    validateEmail(email);
  };

  // Handle mobile change with validation
  const handleMobileChange = (e) => {
    const mobile = e.target.value;
    
    // Limit to 11 digits
    if (mobile.length > 11) {
      return;
    }
    
    setPassengerInformation({
      ...passengerInformation,
      login_mobile: mobile,
    });
    validateMobile(mobile);
  };

  useEffect(() => {
    countryName?.find((item, index) => {
      if (item?.id == webSettingData?.country) {
        setValues({ ...values, mobile_country_code: item?.phonecode });
      }
    });
  }, [countryName]);

  return (
    <>
      {!token && (
        <LoginWrapper isRTL={isRTL}>
          <strong>
            {languageData?.checkout_page_question[webSettingData?.language]}
          </strong>
          <LoginText
            onClick={handleLogin}
            textcolor={webSettingData?.buttoncolor}
            texthvcolor={webSettingData?.buttoncolorhover}
            isRTL={isRTL}
          >
            {
              languageData?.checkout_page_login_page_link[
                webSettingData?.language
              ]
            }
          </LoginText>
        </LoginWrapper>
      )}
      <ContactWrapper isRTL={isRTL}>
        <label htmlFor="email">
          {
            languageData?.checkout_page_contact_details_text[
              webSettingData?.language
            ]
          }
          <samp style={{ color: "red" }}>
            {" "}
            <b>*</b>
          </samp>
        </label>
        <div>
          <ContactInputWrapper>
            <div style={{ position: "relative", width: "100%" }}>
              <TextField
                id="email"
                disabled={isDisabled}
                name="login_email"
                type="email"
                placeholder={
                  languageData?.checkout_page_contact_details_input_email[
                    webSettingData?.language
                  ]
                }
                value={passengerInformation?.login_email}
                onChange={handleEmailChange}
                style={{
                  borderColor: emailError ? "#dc3545" : "#eaeaea",
                }}
              />
              {emailError && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    marginTop: "4px",
                    padding: "8px 12px",
                    backgroundColor: "#dc3545",
                    color: "#fff",
                    fontSize: "13px",
                    borderRadius: "6px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    zIndex: 10,
                    maxWidth: "100%",
                    whiteSpace: "normal",
                    lineHeight: "1.4",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "-4px",
                      left: "16px",
                      width: 0,
                      height: 0,
                      borderLeft: "6px solid transparent",
                      borderRight: "6px solid transparent",
                      borderBottom: "6px solid #dc3545",
                    }}
                  />
                  {emailError}
                </div>
              )}
            </div>

            <UserContactWrapper style={{ position: "relative" }}>
              {!token && (
                <ThemeSelect
                  compact
                  id="CountryCode"
                  name="mobile_country_code"
                  themeColor={webSettingData?.buttoncolor || "#1e40af"}
                  value={values?.mobile_country_code || ""}
                  placeholder="+"
                  onChange={(next) =>
                    handleChange({
                      target: { name: "mobile_country_code", value: next },
                    })
                  }
                  options={countryName.map((item) => ({
                    value: String(item.phonecode),
                    label: `+${item.phonecode}`,
                  }))}
                />
              )}

              <TextField
                disabled={isDisabled}
                name="login_mobile"
                type="number"
                onKeyDown={(e) =>
                  exceptThisSymbols.includes(e.key) && e.preventDefault()
                }
                placeholder={
                  languageData?.checkout_page_contact_details_input_phone[
                    webSettingData?.language
                  ]
                }
                value={passengerInformation?.login_mobile}
                onChange={handleMobileChange}
                style={{ 
                  border: "0px solid #eaeaea",
                  borderColor: mobileError ? "#dc3545" : "#eaeaea",
                }}
              />
              {mobileError && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    marginTop: "4px",
                    padding: "8px 12px",
                    backgroundColor: "#dc3545",
                    color: "#fff",
                    fontSize: "13px",
                    borderRadius: "6px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    zIndex: 10,
                    whiteSpace: "normal",
                    lineHeight: "1.4",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "-4px",
                      left: "16px",
                      width: 0,
                      height: 0,
                      borderLeft: "6px solid transparent",
                      borderRight: "6px solid transparent",
                      borderBottom: "6px solid #dc3545",
                    }}
                  />
                  {mobileError}
                </div>
              )}
            </UserContactWrapper>
          </ContactInputWrapper>
          <p id="email-error" style={{ color: "red" }}></p>
          <ContactText isRTL={isRTL}>
            {languageData?.checkout_page_text[webSettingData?.language]}
          </ContactText>
        </div>
      </ContactWrapper>
    </>
  );
};

export default Contact;
