import { useEffect, useState } from "react";
import { formatOtpCountdown, otpExpiresIn, otpSecondsLeft } from "../../../helpers/otpTimer";
import { useSelector } from "react-redux";
import ThemeSelect from "../ThemeSelect";
import { toast } from "react-toastify";
import languageData from "../../../lib/lang.config.json";
import TextField from "../../../bootstrap/TextField/index.jsx";
import {
  Address,
  Country,
  FirstNameGender,
  FormWrapper,
  Passenger,
  UpdatedButton,
  UserContactWrapper,
} from "./UserProfile.styles.js";

const UserProfile = ({ token }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const [countryName, setCountryName] = useState([]);
  const [values, setvalues] = useState({
    first_name: "",
    last_name: "",
    country_id: "",
    city: "",
    address: "",
    login_email: "",
    login_mobile: "",
  });
  const [otpChallenges, setOtpChallenges] = useState([]);
  const [otpCodes, setOtpCodes] = useState({});
  const [otpDeadlines, setOtpDeadlines] = useState({});
  const [otpNow, setOtpNow] = useState(Date.now());
  const label = (key, fallback) => languageData?.[key]?.[lang] || fallback;
  const otpApiMessage = (message, fallbackKey, fallback) => {
    const text = String(message || "");
    if (text === "The verification code is incorrect.") {
      return label("otp_invalid", "The verification code is incorrect.");
    }
    if (text === "The verification code has expired.") {
      return label("otp_expired", "The verification code has expired.");
    }
    if (text === "Please wait before requesting another code.") {
      return label("otp_wait", "Please wait before requesting another code.");
    }
    if (text === "A new verification code was sent.") {
      return label("otp_resent", "A new verification code was sent.");
    }
    if (text === "Too many incorrect attempts. Request a new code.") {
      return label("otp_too_many", "Too many incorrect attempts. Request a new code.");
    }
    if (text === "Verification request was not found.") {
      return label("otp_missing", "Verification request was not found.");
    }
    if (text === "You cannot request a verification code more than 3 times per day.") {
      return label("otp_daily_limit", "You cannot request a verification code more than 3 times per day.");
    }
    return text || label(fallbackKey, fallback);
  };

  useEffect(() => {
    try {
      setvalues(JSON.parse(localStorage.getItem("userProfileInfo")));
    } catch {
      setvalues({
        first_name: "",
        last_name: "",
        country_id: "",
        city: "",
        address: "",
      });
    }
  }, [token]);

  useEffect(() => {
    if (otpChallenges.length === 0) return undefined;
    const id = window.setInterval(() => setOtpNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [otpChallenges.length]);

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

  const getCountry = () =>
    countryName.findIndex(
      (country) => String(country.id) === String(values?.country_id)
    );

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();

    formData.append("first_name", values?.first_name);
    formData.append("last_name", values?.last_name);
    formData.append("country_id", values?.country_id);
    formData.append("city", values?.city);
    formData.append("address", values?.address);
    formData.append("login_email", values?.login_email || "");
    formData.append("login_mobile", values?.login_mobile || "");

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/profileinfo`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const result = await response.json();
      if (result?.status === "success" && result?.needs_otp) {
        const challenges = Array.isArray(result.challenges) ? result.challenges : [];
        const deadlines = {};
        challenges.forEach((challenge) => {
          if (challenge?.otp_token) {
            deadlines[challenge.otp_token] = Date.now() + otpExpiresIn(challenge.expires_in) * 1000;
          }
        });
        setOtpChallenges(challenges);
        setOtpDeadlines(deadlines);
        setOtpNow(Date.now());
        setOtpCodes({});
        toast.success(label("otp_profile_help", "Enter the verification code sent to the new email or mobile number."));
        return;
      }
      if (result?.status === "success") {
        localStorage.setItem("userProfileInfo", JSON.stringify(values));
        toast.success(languageData?.common_success_message?.[lang] || "Success");
        return;
      }
      toast.error(otpApiMessage(result?.message || result?.error?.login_email || result?.error?.login_mobile, "otp_invalid", "Could not update profile"));
    } catch (error) {
      console.log("passenger info update error", error);
    }
  };

  return (
    <FormWrapper onSubmit={handleSubmit}>
      {token && (
        <>
          <Passenger>
            <label htmlFor="name">{languageData?.profile_passenger_label?.[lang] || "Passenger"}</label>
            <UserContactWrapper>
              <FirstNameGender>
                <TextField
                  id="name"
                  name="first_name"
                  type="text"
                  placeholder={languageData?.profile_placeholder_first_name?.[lang] || "First Name"}
                  autoComplete="nope"
                  value={values?.first_name}
                  onChange={(e) =>
                    setvalues({ ...values, first_name: e.target.value })
                  }
                />
              </FirstNameGender>
              <TextField
                type="text"
                placeholder={languageData?.profile_placeholder_surname?.[lang] || "Surname"}
                name="last_name"
                value={values?.last_name}
                onChange={(e) =>
                  setvalues({ ...values, last_name: e.target.value })
                }
                autoComplete="nope"
              />
            </UserContactWrapper>
          </Passenger>
          {/* end passenger */}

          <Address>
            <label htmlFor="email">{languageData?.profile_email_label?.[lang] || "Email"}</label>
            <TextField
              id="email"
              type="email"
              placeholder={languageData?.profile_placeholder_email?.[lang] || "Email"}
              name="login_email"
              value={values?.login_email || ""}
              onChange={(e) => setvalues({ ...values, login_email: e.target.value })}
            />
          </Address>

          <Address>
            <label htmlFor="mobile">{languageData?.profile_mobile_label?.[lang] || "Mobile"}</label>
            <TextField
              id="mobile"
              type="text"
              placeholder={languageData?.profile_placeholder_mobile?.[lang] || "Mobile"}
              name="login_mobile"
              value={values?.login_mobile || ""}
              onChange={(e) => setvalues({ ...values, login_mobile: e.target.value })}
            />
          </Address>

          <Address>
            <label htmlFor="city">{languageData?.profile_city_label?.[lang] || "City"}</label>
            <TextField
              type="text"
              placeholder={languageData?.profile_placeholder_city?.[lang] || "City"}
              name="city"
              value={values?.city}
              onChange={(e) => setvalues({ ...values, city: e.target.value })}
            />
          </Address>

          <Address>
            <label htmlFor="address">{languageData?.profile_address_label?.[lang] || "Address"}</label>
            <TextField
              id="address"
              type="text"
              placeholder={languageData?.profile_placeholder_address?.[lang] || "Address"}
              name="address"
              value={values?.address}
              onChange={(e) =>
                setvalues({ ...values, address: e.target.value })
              }
            />
          </Address>
          {/* end Address */}

          <Country>
            <label htmlFor="countryName">{languageData?.profile_country_label?.[lang] || "Country Name"}</label>

            <ThemeSelect
              name="country_id"
              themeColor={webSettingData?.buttoncolor || "#1e40af"}
              placeholder={languageData?.profile_placeholder_country_select?.[lang] || "Select country..."}
              value={values?.country_id || ""}
              onChange={(next) => setvalues({ ...values, country_id: next })}
              options={countries.map((item) => ({
                value: String(item.id),
                label: item.label,
              }))}
            />
          </Country>
          {otpChallenges.length > 0 && (
            <Address>
              <label>{label("otp_profile_title", "Confirm the change")}</label>
              <p>{label("otp_profile_help", "Enter the verification code sent to the new email or mobile number.")}</p>
              {otpChallenges.map((challenge) => {
                const left = otpSecondsLeft(otpDeadlines[challenge.otp_token], otpNow);
                return (
                <div key={challenge.otp_token} style={{ marginBottom: 12 }}>
                  <p>
                    {label("otp_sent_to", "Code sent to")} {challenge.destination_masked}
                  </p>
                  <p>
                    {left > 0
                      ? `${label("otp_expires_in", "Code expires in")} ${formatOtpCountdown(left)}`
                      : label("otp_expired", "The verification code has expired.")}
                  </p>
                  <TextField
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder={label("otp_code", "Verification code")}
                    value={otpCodes[challenge.otp_token] || ""}
                    onChange={(e) =>
                      setOtpCodes((prev) => ({
                        ...prev,
                        [challenge.otp_token]: e.target.value.replace(/\D/g, "").slice(0, 6),
                      }))
                    }
                  />
                  <UpdatedButton
                    type="button"
                    btnbgcolor={webSettingData?.buttoncolor}
                    btnbghvcolor={webSettingData?.buttoncolorhover}
                    btntextcolor={webSettingData?.buttontextcolor}
                    disabled={left <= 0}
                    onClick={async () => {
                      if (left <= 0) {
                        toast.error(label("otp_expired", "The verification code has expired."));
                        return;
                      }
                      const response = await fetch(
                        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/profile/verify`,
                        {
                          method: "POST",
                          headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                            Accept: "application/json",
                          },
                          body: JSON.stringify({
                            otp_token: challenge.otp_token,
                            otp: otpCodes[challenge.otp_token] || "",
                          }),
                        }
                      );
                      const result = await response.json();
                      if (result?.status === "success") {
                        const next = otpChallenges.filter((item) => item.otp_token !== challenge.otp_token);
                        setOtpChallenges(next);
                        if (result?.data) {
                          const updated = {
                            ...values,
                            login_email: result.data.login_email || values.login_email,
                            login_mobile: result.data.login_mobile || values.login_mobile,
                          };
                          setvalues(updated);
                          localStorage.setItem("userProfileInfo", JSON.stringify(updated));
                        }
                        toast.success(languageData?.common_success_message?.[lang] || "Success");
                        return;
                      }
                      toast.error(otpApiMessage(result?.message, "otp_invalid", "The verification code is incorrect."));
                    }}
                  >
                    {label("otp_verify", "Verify")}
                  </UpdatedButton>
                  <UpdatedButton
                    type="button"
                    btnbgcolor={webSettingData?.buttoncolor}
                    btnbghvcolor={webSettingData?.buttoncolorhover}
                    btntextcolor={webSettingData?.buttontextcolor}
                    onClick={async () => {
                      const response = await fetch(
                        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/profile/resend`,
                        {
                          method: "POST",
                          headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                            Accept: "application/json",
                          },
                          body: JSON.stringify({ otp_token: challenge.otp_token }),
                        }
                      );
                      const result = await response.json();
                      if (result?.status === "success") {
                        setOtpDeadlines((prev) => ({
                          ...prev,
                          [challenge.otp_token]: Date.now() + otpExpiresIn(result.expires_in) * 1000,
                        }));
                        setOtpNow(Date.now());
                        setOtpCodes((prev) => ({ ...prev, [challenge.otp_token]: "" }));
                        toast.success(otpApiMessage(result?.message, "otp_resent", "A new verification code was sent."));
                        return;
                      }
                      toast.error(otpApiMessage(result?.message, "otp_resend", "Resend code"));
                    }}
                  >
                    {label("otp_resend", "Resend code")}
                  </UpdatedButton>
                </div>
                );
              })}
            </Address>
          )}

          <UpdatedButton
            btnbgcolor={webSettingData?.buttoncolor}
            btnbghvcolor={webSettingData?.buttoncolorhover}
            btntextcolor={webSettingData?.buttontextcolor}
          >
            {languageData?.profile_update_btn?.[lang] || "Update"}
          </UpdatedButton>
        </>
      )}
    </FormWrapper>
  );
};

export default UserProfile;
