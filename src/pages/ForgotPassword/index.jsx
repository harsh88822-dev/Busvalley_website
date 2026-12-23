import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useHistory, useLocation } from "react-router";
import { toast } from "react-toastify";
import { FaClock, FaMapMarkedAlt, FaHeadset } from "react-icons/fa";
import emailPhoto from "../../assets/login/email.svg";
import Layout from "../../bootstrap/Layout";
import TextField from "../../bootstrap/TextField/index.jsx";
import languageData from "../../lib/lang.config.json";
import {
  AuthSplitWrapper,
  FormPanel,
  FormPanelInner,
  Form,
  FormHeader,
  SubHeader,
  InputField,
  SubmitButton,
  BackButton,
  PromoPanel,
  PromoDecor,
  PromoContent,
  PromoHeadline,
  PromoSubtitle,
  PromoFeatureList,
  PromoFeatureItem,
  PromoFooter,
  VisitSiteBtn,
  PromoFABs,
  PromoFAB,
} from "./ForgotPassword.styles.js";

export const ForgotPassword = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [values, setValues] = useState({
    email: "",
  });
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const history = useHistory();
  const location = useLocation();
  const bookingEmail = location.state?.email || "";
  const isBookingResetFlow = Boolean(location.state?.fromBooking && bookingEmail);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  useEffect(() => {
    if (isBookingResetFlow) {
      setValues((prev) => ({
        ...prev,
        email: bookingEmail,
      }));
    }
  }, [isBookingResetFlow, bookingEmail]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();

    formData.append("email", values?.email);
    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/website/emails/check/email/pass`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (result?.status === "success") {
      localStorage.setItem("slug", JSON.stringify(result?.slug));
      setValues({
        email: "",
      });
      toast.success(languageData?.common_success_message?.[lang] || "Success");
      history.push("/reset-password");
    } else {
      toast.error(
        result?.message ||
          languageData?.common_error_occurred?.[lang] ||
          "Error occurred"
      );
    }
  };

  const lang = webSettingData?.language || "en";
  const themeColor = webSettingData?.buttoncolor || "#2563eb";
  const themeLight = webSettingData?.buttoncolorhover || "#3b82f6";

  return (
    <Layout 
      title={languageData?.seo_forgot_title?.[lang] || "Forgot Password - BusValley"} 
      userProfileInfo={userProfileInfo}
    >
      <AuthSplitWrapper>
        <FormPanel style={{ "--brand-color": themeColor, "--brand-color-light": themeLight }}>
          <FormPanelInner>
            <Form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
              <FormHeader>
                {isBookingResetFlow
                  ? (languageData?.booking_reset_page_title?.[lang] || "Reset Password?")
                  : (languageData?.forgot_page_title?.[lang] || "Forgot Password?")}
              </FormHeader>
              <SubHeader>
                {isBookingResetFlow
                  ? (languageData?.booking_reset_page_sub_title?.[lang] || "We will use this account email to reset your password.")
                  : (languageData?.forgot_page_sub_title?.[lang] || "Please enter your email address and we will send you a code to reset your password.")}
              </SubHeader>

              <InputField>
                <label htmlFor="forgot-email">
                  {languageData?.forgot_page_email_input?.[lang] || "Email Address"}
                </label>
                <TextField
                  id="forgot-email"
                  name="email"
                  img={emailPhoto}
                  alt="EmailIcon"
                  placeholder={languageData?.forgot_page_email_input?.[lang] || "Enter your email"}
                  type="email"
                  onChange={handleChange}
                  value={values.email}
                  inputClassName={isBookingResetFlow ? "readonly-email" : ""}
                  readOnly={isBookingResetFlow}
                  required
                />
                {isBookingResetFlow && (
                  <small style={{ color: "#64748b", display: "block", marginTop: "6px" }}>
                    {languageData?.booking_reset_page_email_locked_hint?.[lang] || "This email is your username and cannot be changed here."}
                  </small>
                )}
              </InputField>
              
              <InputField style={{ marginTop: '24px' }}>
                <SubmitButton
                  type="submit"
                  btntextcolor={webSettingData?.buttontextcolor || "white"}
                >
                  {isBookingResetFlow
                    ? (languageData?.booking_reset_page_submit_button?.[lang] || "Reset Password")
                    : (languageData?.forgot_page_submit_button?.[lang] || "Apply")}
                </SubmitButton>
              </InputField>
              
              <InputField>
                <BackButton type="button" onClick={() => history.push('/login')}>
                  {languageData?.forgot_page_back_to_login_btn?.[lang] || "Back to Login"}
                </BackButton>
              </InputField>
            </Form>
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
              <PromoFAB href="/contact-us" className="green" aria-label={languageData?.auth_fab_contact?.[lang] || "Contact / Chat"}>💬</PromoFAB>
              <PromoFAB href="mailto:support@example.com" className="orange" aria-label={languageData?.auth_fab_email?.[lang] || "Email support"}>✉</PromoFAB>
            </PromoFABs>
          </PromoFooter>
        </PromoPanel>
      </AuthSplitWrapper>
    </Layout>
  );
};

export default ForgotPassword;
