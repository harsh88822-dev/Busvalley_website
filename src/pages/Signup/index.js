/**
 * Signup – mobile-first: runtime lookup, then new signup or claim existing passenger.
 */

import { useEffect, useRef, useState } from "react";
import { Link, useHistory, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaClock, FaMapMarkedAlt, FaHeadset } from "react-icons/fa";
import emailPhoto from "../../assets/login/email.svg";
import Layout from "../../bootstrap/Layout";
import TextField from "../../bootstrap/TextField/index.jsx";
import Input from "../../components/Ui/Input/index.jsx";
import ThemeSelect from "../../components/Ui/ThemeSelect";
import SocialAuthButtons from "../../components/Ui/SocialAuthButtons";
import { completeSocialSession } from "../../helpers/socialAuth";
import { getReferralDeviceId, readReferralQuery } from "../../helpers/referralDevice";
import { formatOtpCountdown, otpExpiresIn, otpSecondsLeft } from "../../helpers/otpTimer";
import { useRTLContext } from "../../components/RTLProvider";
import languageData from "../../lib/lang.config.json";
import {
  Account,
  AlreadyRegisteredBox,
  AuthSplitWrapper,
  AuthTab,
  AuthTabs,
  CheckBox,
  ClaimCard,
  ClaimCardTitle,
  ClaimDetailRow,
  ConditionLink,
  ErrrorMsg,
  Extra,
  Form,
  FormHeader,
  FormPanel,
  FormPanelInner,
  FormWrapper,
  InnerFormWrapper,
  InputField,
  LookupHint,
  NameWrapper,
  PasswordWrapper,
  PhoneWrapper,
  PromoContent,
  PromoDecor,
  PromoFeatureItem,
  PromoFeatureList,
  PromoFAB,
  PromoFABs,
  PromoFooter,
  PromoHeadline,
  PromoPanel,
  PromoSubtitle,
  Select,
  SignupButton,
  SignupFooter,
  SingupLink,
  SubHeader,
  VisitSiteBtn,
} from "./Signup.styles.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;
const MOBILE_LOOKUP_DEBOUNCE_MS = 500;

/** idle | checking | available | claimable | registered | error */
const LOOKUP = {
  IDLE: "idle",
  CHECKING: "checking",
  AVAILABLE: "available",
  CLAIMABLE: "claimable",
  REGISTERED: "registered",
  ERROR: "error",
};

const emptyFieldErrors = () => ({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  rePassword: "",
  terms: "",
});

const emptyValues = () => ({
  email: "",
  phone: "",
  password: "",
  rePassword: "",
  firstName: "",
  lastName: "",
  id_type: "Nid",
  id_number: "",
  country_id: "",
  mobile_country_code: "",
  terms_and_condition: false,
  referral_code: "",
});

export const Signup = () => {
  const { isRTL } = useRTLContext();
  const { webSettingData } = useSelector((state) => state.busLists);
  const [values, setValues] = useState(emptyValues);
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const [passworType, setPasswordType] = useState(true);
  const [rePassworType, setRePasswordType] = useState(true);
  const [countryName, setCountryName] = useState([]);
  const [emailStatus, setEmailStatus] = useState(null);
  const [mobileError, setMobileError] = useState("");
  const [fieldErrors, setFieldErrors] = useState(emptyFieldErrors);
  const [lookupState, setLookupState] = useState(LOOKUP.IDLE);
  const [lookupProfile, setLookupProfile] = useState(null);
  const [lookupMessage, setLookupMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [otpToken, setOtpToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpMasked, setOtpMasked] = useState("");
  const [otpLeft, setOtpLeft] = useState(0);
  const otpDeadlineRef = useRef(0);
  const lookupSeq = useRef(0);
  const exceptThisSymbols = ["e", "E", "+", "-", "."];
  const history = useHistory();
  const location = useLocation();

  useEffect(() => {
    const ref = readReferralQuery();
    if (ref) {
      setValues((prev) => ({ ...prev, referral_code: String(ref).toUpperCase() }));
    }
  }, []);

  const beginOtpTimer = (expiresIn) => {
    const seconds = otpExpiresIn(expiresIn);
    otpDeadlineRef.current = Date.now() + seconds * 1000;
    setOtpLeft(seconds);
  };

  useEffect(() => {
    if (!otpToken) {
      otpDeadlineRef.current = 0;
      setOtpLeft(0);
      return undefined;
    }
    const tick = () => setOtpLeft(otpSecondsLeft(otpDeadlineRef.current));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [otpToken]);

  const lang = webSettingData?.language || "en";
  const label = (key, fallback) =>
    languageData?.[key]?.[lang] || fallback;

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

  const setFieldError = (name, message) => {
    setFieldErrors((prev) => ({ ...prev, [name]: message }));
  };

  const clearFieldError = (name) => {
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const inputBorder = (hasError) =>
    hasError ? { borderColor: "#dc3545" } : undefined;

  const isMobileFormatValid = (mobile) =>
    Boolean(mobile) && mobile.startsWith("0") && mobile.length === 11;

  const validateFirstName = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return label("signup_first_name_required", "First name field is required");
    if (trimmed.length < 2) {
      return label("signup_first_name_invalid", "First name must be at least 2 characters");
    }
    return "";
  };

  const validateLastName = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return label("signup_last_name_required", "Last name field is required");
    if (trimmed.length < 2) {
      return label("signup_last_name_invalid", "Last name must be at least 2 characters");
    }
    return "";
  };

  const validateEmail = (value, { required = true } = {}) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) {
      return required
        ? label("signup_email_required", "Email field is required")
        : "";
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      return label("signup_email_invalid", "Please enter a valid email address");
    }
    return "";
  };

  const validatePassword = (value) => {
    if (!value) return label("signup_password_required", "Password field is required");
    if (value.length < MIN_PASSWORD_LENGTH) {
      return label("signup_password_min_length", "Password must be at least 6 characters");
    }
    return "";
  };

  const validateRePassword = (value, password) => {
    if (!value) return label("signup_repassword_required", "Re-Password field is required");
    if (value !== password) {
      return label("signup_password_mismatch", "Passwords do not match");
    }
    return "";
  };

  const validateTerms = (accepted) => {
    if (!accepted) {
      return label("signup_terms_required", "Please check terms and conditions");
    }
    return "";
  };

  const validateMobileValue = (mobile) => {
    if (!mobile) {
      return label("signup_phone_required", "Phone number field is required");
    }
    if (!mobile.startsWith("0")) {
      return label(
        "signup_mobile_start_zero_error",
        "Mobile number must start with 0"
      );
    }
    if (mobile.length < 11) {
      return label(
        "signup_mobile_11_digits_error",
        "Mobile number must be 11 digits"
      );
    }
    if (mobile.length > 11) {
      return label(
        "signup_mobile_max_11_digits_error",
        "Mobile number must be maximum 11 digits"
      );
    }
    return "";
  };

  useEffect(() => {
    countryName?.find((item) => {
      if (item?.id == webSettingData?.country) {
        setValues((prev) => ({
          ...prev,
          country_id: item?.id,
          mobile_country_code: item?.phonecode,
        }));
      }
    });
  }, [countryName, webSettingData?.country]);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));

    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/countries`)
      .then((res) => res.json())
      .then((data) => setCountryName(data.data));
  }, []);

  // Prefill from guest booking confirmation.
  useEffect(() => {
    const prefill = location?.state;
    if (!prefill?.fromGuestBooking) return;

    setValues((prev) => ({
      ...prev,
      email: prefill.email || prev.email,
      phone: prefill.mobile || prev.phone,
      firstName: prefill.firstName || prev.firstName,
      lastName: prefill.lastName || prev.lastName,
    }));
  }, [location?.state]);

  const isGuestOrEmptyEmail = (email) => {
    const e = String(email || "").trim().toLowerCase();
    if (!e) return true;
    return e.includes("@busvalley.local") || e.startsWith("guest+");
  };

  const applyClaimableProfile = (profile) => {
    const firstName = String(profile?.first_name || "").trim();
    const lastName = String(profile?.last_name || "").trim();
    const email = String(profile?.login_email || profile?.email || "").trim();
    const hasEmail =
      profile?.has_email === true ||
      (!isGuestOrEmptyEmail(email) && Boolean(email));

    setLookupState(LOOKUP.CLAIMABLE);
    setLookupProfile({
      first_name: firstName,
      last_name: lastName,
      has_email: hasEmail,
      email_masked: profile?.email_masked || "",
      can_claim: true,
      needs_password: true,
    });
    setLookupMessage(
      label(
        "signup_mobile_found_claim",
        "We found your booking details. Complete the form and set a password."
      )
    );
    setValues((prev) => ({
      ...prev,
      firstName: firstName || prev.firstName,
      lastName: lastName || prev.lastName,
      // Only prefill a real email; guest placeholders stay empty so user enters one.
      email: hasEmail && email ? email : prev.email,
    }));
  };

  const runMobileLookup = async (mobile) => {
    const seq = ++lookupSeq.current;
    setLookupState(LOOKUP.CHECKING);
    setLookupMessage(
      label("signup_mobile_checking", "Checking mobile number…")
    );
    setLookupProfile(null);

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/mobile/lookup`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ login_mobile: mobile }),
        }
      );

      let result = {};
      try {
        result = await response.json();
      } catch {
        result = {};
      }
      if (seq !== lookupSeq.current) return;

      // Lookup must succeed for correct claim vs registered branching.
      // Do not use old POST /passangers/mobile for this step.
      if (!response.ok || result?.status !== "success" || !result?.data) {
        setLookupState(LOOKUP.ERROR);
        setLookupMessage(
          label(
            "signup_mobile_lookup_failed",
            "Could not check this mobile number. Please try again."
          )
        );
        return;
      }

      const data = result.data;

      // Case 3: brand new
      if (!data.exists) {
        setLookupState(LOOKUP.AVAILABLE);
        setLookupMessage(
          label(
            "signup_mobile_available",
            "New number — continue with registration"
          )
        );
        return;
      }

      // Case 1: agent / default password → claim
      if (data.can_claim === true || data.needs_password === true) {
        applyClaimableProfile(data);
        return;
      }

      // Case 2: fully registered → sign in only
      setLookupState(LOOKUP.REGISTERED);
      setLookupProfile(data);
      setLookupMessage(
        label(
          "signup_mobile_already_registered",
          "This mobile is already registered. Please sign in."
        )
      );
    } catch (error) {
      if (seq !== lookupSeq.current) return;
      console.log("Mobile lookup error", error);
      setLookupState(LOOKUP.ERROR);
      setLookupMessage(
        label(
          "signup_mobile_lookup_failed",
          "Could not check this mobile number. Please try again."
        )
      );
    }
  };

  // Runtime mobile lookup (debounced).
  useEffect(() => {
    const mobile = values.phone;
    const formatError = validateMobileValue(mobile);

    if (!mobile) {
      lookupSeq.current += 1;
      setLookupState(LOOKUP.IDLE);
      setLookupProfile(null);
      setLookupMessage("");
      setMobileError("");
      return undefined;
    }

    if (formatError) {
      lookupSeq.current += 1;
      setLookupState(LOOKUP.IDLE);
      setLookupProfile(null);
      setLookupMessage("");
      setMobileError(formatError);
      return undefined;
    }

    setMobileError("");
    const timer = setTimeout(() => {
      runMobileLookup(mobile);
    }, MOBILE_LOOKUP_DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.phone]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    if (fieldErrors[name]) clearFieldError(name);
    if (name === "password" && fieldErrors.rePassword && value === values.rePassword) {
      clearFieldError("rePassword");
    }
  };

  const handleNameBlur = (e) => {
    const { name, value } = e.target;
    const message =
      name === "firstName" ? validateFirstName(value) : validateLastName(value);
    setFieldError(name, message);
  };

  const handleEmailFieldBlur = async () => {
    const needsEmail =
      lookupState === LOOKUP.AVAILABLE ||
      (lookupState === LOOKUP.CLAIMABLE && !lookupProfile?.has_email);
    const message = validateEmail(values.email, { required: needsEmail });
    setFieldError("email", message);
    if (message) return;
    if (!needsEmail) {
      setEmailStatus(null);
      return;
    }
    await handleEmailBlur();
  };

  const handlePasswordBlur = () => {
    setFieldError("password", validatePassword(values.password));
    if (values.rePassword) {
      setFieldError(
        "rePassword",
        validateRePassword(values.rePassword, values.password)
      );
    }
  };

  const handleRePasswordBlur = () => {
    setFieldError(
      "rePassword",
      validateRePassword(values.rePassword, values.password)
    );
  };

  const handleMobileChange = (e) => {
    const mobile = e.target.value;
    if (mobile.length > 11) return;

    setValues({ ...values, phone: mobile });
    const formatError = validateMobileValue(mobile);
    setMobileError(formatError);
    setFieldError("phone", formatError);
    setLookupState(LOOKUP.IDLE);
    setLookupProfile(null);
    setLookupMessage("");
  };

  const updateTerms = (e) => {
    const checked = e.target.checked;
    setValues({ ...values, terms_and_condition: checked });
    if (checked) clearFieldError("terms");
    else setFieldError("terms", validateTerms(false));
  };

  const validateNewSignupForm = () => {
    const nextErrors = {
      firstName: validateFirstName(values.firstName),
      lastName: validateLastName(values.lastName),
      email: validateEmail(values.email, { required: true }),
      phone: mobileError || validateMobileValue(values.phone),
      password: validatePassword(values.password),
      rePassword: validateRePassword(values.rePassword, values.password),
      terms: validateTerms(values.terms_and_condition),
    };
    setFieldErrors(nextErrors);
    return {
      isValid: Object.values(nextErrors).every((message) => !message),
      errors: nextErrors,
    };
  };

  const validateClaimForm = () => {
    const needsEmail = !lookupProfile?.has_email;
    const nextErrors = {
      firstName: validateFirstName(values.firstName),
      lastName: validateLastName(values.lastName),
      email: validateEmail(values.email, { required: needsEmail }),
      phone: mobileError || validateMobileValue(values.phone),
      password: validatePassword(values.password),
      rePassword: validateRePassword(values.rePassword, values.password),
      terms: validateTerms(values.terms_and_condition),
    };
    setFieldErrors(nextErrors);
    return {
      isValid: Object.values(nextErrors).every((message) => !message),
      errors: nextErrors,
    };
  };

  const handleClaimSubmit = async () => {
    const { isValid, errors } = validateClaimForm();
    if (!isValid) {
      const firstError = Object.values(errors).find(Boolean);
      if (firstError) toast.error(firstError);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("login_mobile", values.phone);
      formData.append("password", values.password);
      formData.append("repassword", values.rePassword);
      formData.append("first_name", values.firstName || "");
      formData.append("last_name", values.lastName || "");
      // Email required by API when account has no real email yet.
      if (!lookupProfile?.has_email && values.email?.trim()) {
        formData.append("login_email", values.email.trim());
      }

      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/claim`,
        {
          method: "POST",
          body: formData,
        }
      );
      const result = await response.json();

      if (result?.status === "success" && result?.data) {
        localStorage.setItem("token", result.data);
        toast.success(
          result?.message ||
            label("signup_claim_success", "Account activated successfully")
        );
        window.location.assign("/");
        return;
      }

      toast.error(
        result?.error?.login_email ||
          result?.error?.login_mobile ||
          result?.error?.password ||
          result?.error?.repassword ||
          result?.message ||
          label("signup_claim_failed", "Could not activate account")
      );
    } catch (error) {
      console.log("claim error", error);
      toast.error(label("signup_claim_failed", "Could not activate account"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewSignupSubmit = async () => {
    const { isValid, errors } = validateNewSignupForm();
    if (!isValid) {
      const firstError = Object.values(errors).find(Boolean);
      if (firstError) toast.error(firstError);
      return;
    }

    if (lookupState !== LOOKUP.AVAILABLE) {
      toast.error(
        label(
          "signup_mobile_validation_wait",
          "Please wait for mobile number validation to complete"
        )
      );
      return;
    }

    if (emailStatus === "success") {
      toast.error(
        label("sign_up_page_email_taken_error", "Email is taken") || "Email is taken"
      );
      return;
    }

    if (!values?.country_id) {
      toast.error(label("signup_country_required", "Country id field is required"));
      return;
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.append("login_email", values?.email);
    formData.append("login_mobile", values?.phone);
    formData.append("password", values?.password);
    formData.append("repassword", values?.rePassword);
    formData.append("first_name", values?.firstName);
    formData.append("last_name", values?.lastName);
    formData.append("id_type", values?.id_type);
    formData.append("id_number", values?.id_number);
    formData.append("country_id", values?.country_id);
    if (String(values?.referral_code || "").trim()) {
      formData.append("referral_code", String(values.referral_code).trim());
    }
    formData.append("device_id", getReferralDeviceId());

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/signup`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (result?.status === "success" && result?.needs_otp) {
        beginOtpTimer(result.expires_in);
        setOtpToken(result.otp_token || "");
        setOtpMasked(result.destination_masked || values?.phone || "");
        setOtpCode("");
        toast.success(label("otp_help", "Enter the 6-digit code sent to your mobile number."));
      } else if (result?.status === "success") {
        toast.success(result?.status);
        setValues(emptyValues());
        history.push("/login");
      } else {
        toast.error(result?.error?.login_email);
        toast.error(result?.error?.login_mobile);
        toast.error(result?.error?.password);
        toast.error(result?.error?.repassword);
        toast.error(result?.error?.id_number);
        toast.error(otpApiMessage(result?.message, "otp_send_failed", "Could not send the verification code."));
      }
    } catch (error) {
      console.log("error", error);
    } finally {
      setSubmitting(false);
    }
  };

  const verifySignupOtp = async () => {
    if (otpLeft <= 0) {
      toast.error(label("otp_expired", "The verification code has expired."));
      return;
    }
    if (String(otpCode).trim().length !== 6) {
      toast.error(label("otp_invalid", "The verification code is incorrect."));
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/signup/verify`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ otp_token: otpToken, otp: String(otpCode).trim() }),
        }
      );
      const result = await response.json();
      if (result?.status === "success") {
        toast.success(result?.data || result?.status);
        setOtpToken("");
        setOtpCode("");
        setOtpLeft(0);
        setValues(emptyValues());
        history.push("/login");
        return;
      }
      toast.error(otpApiMessage(result?.message, "otp_invalid", "The verification code is incorrect."));
    } catch (error) {
      toast.error(label("otp_invalid", "The verification code is incorrect."));
    } finally {
      setSubmitting(false);
    }
  };

  const resendSignupOtp = async () => {
    setSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/signup/resend`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ otp_token: otpToken }),
        }
      );
      const result = await response.json();
      if (result?.status === "success") {
        beginOtpTimer(result.expires_in);
        setOtpCode("");
        toast.success(otpApiMessage(result?.message, "otp_resent", "A new verification code was sent."));
        return;
      }
      toast.error(otpApiMessage(result?.message, "otp_invalid", "The verification code is incorrect."));
    } catch (error) {
      toast.error(label("otp_resend", "Resend code"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otpToken) {
      await verifySignupOtp();
      return;
    }

    if (lookupState === LOOKUP.CHECKING || lookupState === LOOKUP.IDLE) {
      toast.error(
        label(
          "signup_mobile_validation_wait",
          "Please wait for mobile number validation to complete"
        )
      );
      return;
    }

    if (lookupState === LOOKUP.REGISTERED) {
      toast.error(
        label(
          "signup_mobile_already_registered",
          "This mobile is already registered. Please sign in."
        )
      );
      return;
    }

    if (lookupState === LOOKUP.CLAIMABLE) {
      await handleClaimSubmit();
      return;
    }

    await handleNewSignupSubmit();
  };

  const handleSocialSuccess = async (result) => {
    if (!result?.token) return;
    await completeSocialSession(result.token);
    window.location.href = "/tickets";
  };

  const handleEmailBlur = async () => {
    if (!values?.email?.trim()) return;

    const formData = new FormData();
    formData.append("login_email", values.email.trim());

    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/email`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();
    setEmailStatus(result?.status);
  };

  const handlePasswordTypeChange = () => {
    setPasswordType((prevState) => !prevState);
  };

  const handleRePasswordTypeChange = () => {
    setRePasswordType((prevState) => !prevState);
  };

  const themeColor = webSettingData?.buttoncolor || "#2563eb";
  const themeLight = webSettingData?.buttoncolorhover || "#3b82f6";

  const showNewSignupFields = lookupState === LOOKUP.AVAILABLE;
  const showClaimFields = lookupState === LOOKUP.CLAIMABLE;
  const showProfileFields = showNewSignupFields || showClaimFields;
  const showPasswordFields = showProfileFields;
  const showTerms = showPasswordFields;
  const canSubmit =
    !submitting &&
    (lookupState === LOOKUP.AVAILABLE || lookupState === LOOKUP.CLAIMABLE) &&
    !mobileError &&
    isMobileFormatValid(values.phone);

  const displayName = [lookupProfile?.first_name, lookupProfile?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  const lookupTone =
    lookupState === LOOKUP.AVAILABLE
      ? "success"
      : lookupState === LOOKUP.CLAIMABLE
        ? "warn"
        : lookupState === LOOKUP.REGISTERED || lookupState === LOOKUP.ERROR
          ? "error"
          : "muted";

  return (
    <Layout
      title={languageData?.seo_signup_title?.[lang] || "Sign Up - BusValley"}
      description={languageData?.seo_signup_description?.[lang] || "Create a BusValley account to book bus tickets faster, save your preferences, and access exclusive travel deals."}
      keywords="busvalley signup, create account, bus booking registration"
      userProfileInfo={userProfileInfo}
    >
      <AuthSplitWrapper>
        <FormPanel style={{ "--brand-color": themeColor, "--brand-color-light": themeLight }}>
          <FormPanelInner>
            <AuthTabs>
              <AuthTab to="/login">
                {languageData?.auth_login_tab?.[lang] || "Login"}
              </AuthTab>
              <AuthTab to="/signup" className="active">
                {languageData?.auth_register_tab?.[lang] || "Register"}
              </AuthTab>
            </AuthTabs>

            <FormWrapper>
              <InnerFormWrapper>
                <Form onSubmit={handleSubmit}>
                  <FormHeader>
                    {languageData?.sign_up_page_title?.[lang]}
                  </FormHeader>
                  <SubHeader>
                    {otpToken
                      ? label("otp_help", "Enter the 6-digit code sent to your mobile number.")
                      : label(
                          "signup_mobile_first_subtitle",
                          "Enter your mobile number first. We will check if you already have booking details."
                        )}
                  </SubHeader>

                  {otpToken ? (
                    <>
                      <FormHeader>{label("otp_title", "Verify your mobile number")}</FormHeader>
                      <LookupHint>
                        {label("otp_sent_to", "Code sent to")} {otpMasked}
                      </LookupHint>
                      <LookupHint>
                        {otpLeft > 0
                          ? `${label("otp_expires_in", "Code expires in")} ${formatOtpCountdown(otpLeft)}`
                          : label("otp_expired", "The verification code has expired.")}
                      </LookupHint>
                      <InputField>
                        <label htmlFor="signup-otp-code">{label("otp_code", "Verification code")}</label>
                        <TextField
                          id="signup-otp-code"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          value={otpCode}
                          placeholder={label("otp_code", "Verification code")}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        />
                      </InputField>
                      <InputField>
                        <SignupButton
                          type="button"
                          btntextcolor={webSettingData?.buttontextcolor || "white"}
                          disabled={submitting}
                          onClick={verifySignupOtp}
                        >
                          {label("otp_verify", "Verify")}
                        </SignupButton>
                      </InputField>
                      <InputField>
                        <SignupButton
                          type="button"
                          btntextcolor={webSettingData?.buttontextcolor || "white"}
                          disabled={submitting}
                          onClick={resendSignupOtp}
                        >
                          {label("otp_resend", "Resend code")}
                        </SignupButton>
                      </InputField>
                      <LookupHint
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          setOtpToken("");
                          setOtpCode("");
                          setOtpLeft(0);
                        }}
                      >
                        {label("otp_back", "Change details")}
                      </LookupHint>
                    </>
                  ) : (
                    <>

                  <InputField>
                    <label htmlFor="signup-phone">
                      {label("signup_mobile_label", "Mobile number")}
                    </label>
                    <PhoneWrapper>
                      <ThemeSelect
                        compact
                        name="mobile_country_code"
                        id="CountryCode"
                        themeColor={webSettingData?.buttoncolor || "#1e40af"}
                        value={values?.mobile_country_code || ""}
                        placeholder="+"
                        onChange={(next) =>
                          handleChange({
                            target: { name: "mobile_country_code", value: next },
                          })
                        }
                        options={(countryName || []).map((item) => ({
                          value: String(item.phonecode),
                          label: `+${item.phonecode}`,
                        }))}
                      />
                      <TextField
                        id="signup-phone"
                        name="phone"
                        type="number"
                        onKeyDown={(e) =>
                          exceptThisSymbols.includes(e.key) && e.preventDefault()
                        }
                        placeholder={
                          languageData?.sign_up_page_input_phone?.[
                            webSettingData?.language
                          ]
                        }
                        alt="ContactIcon"
                        value={values?.phone}
                        onChange={handleMobileChange}
                        style={{
                          ...inputBorder(
                            fieldErrors.phone || mobileError || lookupState === LOOKUP.ERROR
                          ),
                        }}
                      />
                    </PhoneWrapper>
                    {(fieldErrors.phone || mobileError) && (
                      <ErrrorMsg style={{ marginTop: "4px", fontSize: "13px" }}>
                        {fieldErrors.phone || mobileError}
                      </ErrrorMsg>
                    )}
                    {lookupMessage && !mobileError && (
                      <LookupHint $tone={lookupTone}>{lookupMessage}</LookupHint>
                    )}
                  </InputField>

                  {lookupState === LOOKUP.REGISTERED && (
                    <AlreadyRegisteredBox>
                      {displayName
                        ? `${label(
                            "signup_account_exists_named",
                            "An account for"
                          )} ${displayName} ${label(
                            "signup_account_exists_suffix",
                            "already exists."
                          )}`
                        : label(
                            "signup_account_exists",
                            "An account with this mobile already exists."
                          )}{" "}
                      <Link to="/login">
                        {label("signup_go_sign_in", "Sign in")}
                      </Link>
                    </AlreadyRegisteredBox>
                  )}

                  {showClaimFields && (
                    <ClaimCard>
                      <ClaimCardTitle>
                        {label(
                          "signup_claim_title",
                          "Account found from your booking"
                        )}
                      </ClaimCardTitle>
                      <ClaimDetailRow>
                        <span>{label("signup_claim_mobile", "Mobile")}</span>
                        <span>{values.phone}</span>
                      </ClaimDetailRow>
                      <LookupHint $tone="warn" style={{ marginTop: 8 }}>
                        {label(
                          "signup_claim_fill_form",
                          "We filled your details below. Add any missing fields and set a password to continue."
                        )}
                      </LookupHint>
                    </ClaimCard>
                  )}

                  {showProfileFields && (
                    <NameWrapper>
                      <InputField>
                        <TextField
                          name="firstName"
                          type="text"
                          value={values.firstName}
                          placeholder={
                            languageData?.sign_up_page_input_name?.[
                              webSettingData?.language
                            ]
                          }
                          onChange={handleChange}
                          onBlur={handleNameBlur}
                          style={inputBorder(fieldErrors.firstName)}
                        />
                        {fieldErrors.firstName && (
                          <ErrrorMsg>{fieldErrors.firstName}</ErrrorMsg>
                        )}
                      </InputField>

                      <InputField>
                        <TextField
                          name="lastName"
                          type="text"
                          value={values.lastName}
                          placeholder={
                            languageData?.sign_up_page_input_last_name?.[
                              webSettingData?.language
                            ]
                          }
                          onChange={handleChange}
                          onBlur={handleNameBlur}
                          style={inputBorder(fieldErrors.lastName)}
                        />
                        {fieldErrors.lastName && (
                          <ErrrorMsg>{fieldErrors.lastName}</ErrrorMsg>
                        )}
                      </InputField>
                    </NameWrapper>
                  )}

                  {showProfileFields && (
                    <InputField>
                      <TextField
                        name="email"
                        img={emailPhoto}
                        type="email"
                        value={values.email}
                        placeholder={
                          languageData?.sign_up_page_input_email?.[
                            webSettingData?.language
                          ]
                        }
                        alt="emaildIcon"
                        onChange={handleChange}
                        onBlur={handleEmailFieldBlur}
                        style={inputBorder(
                          fieldErrors.email || emailStatus === "success"
                        )}
                      />
                      {fieldErrors.email && (
                        <ErrrorMsg>{fieldErrors.email}</ErrrorMsg>
                      )}
                      {emailStatus === "success" && !fieldErrors.email && (
                        <ErrrorMsg>
                          {languageData?.sign_up_page_email_taken_error?.[
                            webSettingData?.language || "en"
                          ] || "Email is taken"}
                        </ErrrorMsg>
                      )}
                    </InputField>
                  )}

                  {showPasswordFields && (
                    <PasswordWrapper>
                      <InputField
                        className={isRTL ? "rtl" : ""}
                        style={{ position: "relative" }}
                      >
                        <TextField
                          name="password"
                          type={passworType ? "password" : "text"}
                          value={values.password}
                          placeholder={
                            showClaimFields
                              ? label(
                                  "signup_set_password",
                                  "Set password"
                                )
                              : languageData?.sign_up_page_input_password?.[
                                  webSettingData?.language
                                ]
                          }
                          onChange={handleChange}
                          onBlur={handlePasswordBlur}
                          style={inputBorder(fieldErrors.password)}
                        />
                        <svg
                          onClick={handlePasswordTypeChange}
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                          style={{
                            position: "absolute",
                            top: "29%",
                            left: isRTL ? "unset" : "85%",
                            right: isRTL ? "85%" : "unset",
                            cursor: "pointer",
                            zIndex: 1,
                            transform: "translateX(-50%)",
                          }}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        {fieldErrors.password && (
                          <ErrrorMsg>{fieldErrors.password}</ErrrorMsg>
                        )}
                      </InputField>

                      <InputField
                        className={isRTL ? "rtl" : ""}
                        style={{ position: "relative" }}
                      >
                        <TextField
                          name="rePassword"
                          type={rePassworType ? "password" : "text"}
                          value={values.rePassword}
                          placeholder={
                            languageData?.sign_up_page_input_re_password?.[
                              webSettingData?.language
                            ]
                          }
                          onChange={handleChange}
                          onBlur={handleRePasswordBlur}
                          style={inputBorder(fieldErrors.rePassword)}
                        />
                        <svg
                          onClick={handleRePasswordTypeChange}
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                          style={{
                            position: "absolute",
                            top: "29%",
                            left: isRTL ? "unset" : "85%",
                            right: isRTL ? "85%" : "unset",
                            cursor: "pointer",
                            zIndex: 1,
                            transform: "translateX(-50%)",
                          }}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        {fieldErrors.rePassword && (
                          <ErrrorMsg>{fieldErrors.rePassword}</ErrrorMsg>
                        )}
                      </InputField>
                    </PasswordWrapper>
                  )}

                  {showProfileFields && !showClaimFields && (
                    <InputField>
                      <label htmlFor="signup-referral-code">
                        {label("referral_code_optional", "Referral code (optional)")}
                      </label>
                      <TextField
                        id="signup-referral-code"
                        type="text"
                        name="referral_code"
                        value={values.referral_code || ""}
                        placeholder={label("referral_code_enter", "Enter referral code")}
                        autoCapitalize="characters"
                        autoComplete="off"
                        dir="ltr"
                        maxLength={16}
                        style={{ textTransform: "uppercase" }}
                        onChange={(e) =>
                          setValues((prev) => ({
                            ...prev,
                            referral_code: e.target.value.toUpperCase(),
                          }))
                        }
                      />
                      <LookupHint>
                        {values.referral_code
                          ? label("referral_code_applied", "Referral code applied")
                          : label(
                              "referral_code_help",
                              "Optional. Enter a friend's code to receive the welcome reward after your first completed trip."
                            )}
                      </LookupHint>
                    </InputField>
                  )}

                  {showTerms && (
                    <Extra>
                      <CheckBox>
                        <Input
                          type="checkbox"
                          name="terms_and_condition"
                          onChange={updateTerms}
                        />
                        <Account>
                          {
                            languageData?.sign_up_page_checkbox_text?.[
                              webSettingData?.language
                            ]
                          }
                          <ConditionLink
                            to="/terms-and-condition"
                            textcolor={webSettingData?.buttoncolor}
                          >
                            {
                              languageData?.sign_up_page_terms_link_text?.[
                                webSettingData?.language
                              ]
                            }
                          </ConditionLink>
                        </Account>
                      </CheckBox>
                      {fieldErrors.terms && (
                        <ErrrorMsg>{fieldErrors.terms}</ErrrorMsg>
                      )}
                    </Extra>
                  )}

                  {showProfileFields && (
                    <InputField>
                      <SignupButton
                        btntextcolor={webSettingData?.buttontextcolor || "white"}
                        disabled={!canSubmit}
                      >
                        {submitting
                          ? label("signup_submitting", "Please wait…")
                          : showClaimFields
                            ? label(
                                "signup_claim_submit",
                                "Activate account"
                              )
                            : languageData?.sign_up_page_submit_button?.[lang]}
                      </SignupButton>
                    </InputField>
                  )}

                  <SocialAuthButtons
                    lang={lang}
                    languageData={languageData}
                    themeColor={themeColor}
                    buttonTextColor={webSettingData?.buttontextcolor || "white"}
                    isRTL={isRTL}
                    disabled={submitting}
                    referralCode={values.referral_code || ""}
                    showReferralField={
                      !(showProfileFields && !showClaimFields) &&
                      lookupState !== LOOKUP.REGISTERED
                    }
                    referralFieldLabeled={false}
                    onReferralChange={(code) =>
                      setValues((prev) => ({ ...prev, referral_code: code }))
                    }
                    onSuccess={handleSocialSuccess}
                  />

                    </>
                  )}

                  <SignupFooter>
                    {languageData?.sign_up_page_qustion_text?.[lang]}
                    <SingupLink to="/login">
                      {languageData?.sign_up_page_sign_in_link_text?.[lang]}
                    </SingupLink>
                  </SignupFooter>
                </Form>
              </InnerFormWrapper>
            </FormWrapper>
          </FormPanelInner>
        </FormPanel>

        <PromoPanel>
          <PromoDecor className="ring" />
          <PromoDecor className="dot" />
          <PromoContent>
            <PromoHeadline>
              {languageData?.auth_panel_headline?.[lang] || "Your journey starts here"}
            </PromoHeadline>
            <PromoSubtitle>
              {languageData?.auth_panel_subtitle?.[lang] || "Create an account to book buses and join our community"}
            </PromoSubtitle>
            <PromoFeatureList>
              <PromoFeatureItem>
                <span className="icon-wrap"><FaClock aria-hidden /></span>
                <div>
                  <span className="title">{languageData?.auth_feature_1_title?.[lang] || "Book in minutes"}</span>
                  <p className="desc">{languageData?.auth_feature_1_desc?.[lang] || "Find routes and reserve seats easily"}</p>
                </div>
              </PromoFeatureItem>
              <PromoFeatureItem>
                <span className="icon-wrap"><FaMapMarkedAlt aria-hidden /></span>
                <div>
                  <span className="title">{languageData?.auth_feature_2_title?.[lang] || "Track your trip"}</span>
                  <p className="desc">{languageData?.auth_feature_2_desc?.[lang] || "Real-time updates and e-tickets"}</p>
                </div>
              </PromoFeatureItem>
              <PromoFeatureItem>
                <span className="icon-wrap"><FaHeadset aria-hidden /></span>
                <div>
                  <span className="title">{languageData?.auth_feature_3_title?.[lang] || "24/7 Support"}</span>
                  <p className="desc">{languageData?.auth_feature_3_desc?.[lang] || "We're here whenever you need us"}</p>
                </div>
              </PromoFeatureItem>
            </PromoFeatureList>
          </PromoContent>
          <PromoFooter>
            <VisitSiteBtn to="/">
              {languageData?.auth_panel_visit_site?.[lang] || "Visit site"}
              <span aria-hidden>↗</span>
            </VisitSiteBtn>
            <PromoFABs>
              <PromoFAB href="/contact-us" className="green" aria-label={label("auth_fab_contact", "Contact / Chat")}>💬</PromoFAB>
              <PromoFAB href="mailto:support@example.com" className="orange" aria-label={label("auth_fab_email", "Email support")}>✉</PromoFAB>
            </PromoFABs>
          </PromoFooter>
        </PromoPanel>
      </AuthSplitWrapper>
    </Layout>
  );
};

export default Signup;
