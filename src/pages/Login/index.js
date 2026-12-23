/**
 * Login page – split layout (form left, promo right).
 * Email/phone + password login; supports redirect from booking and “forgot password”.
 */

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useHistory, useLocation } from "react-router";
import { toast } from "react-toastify";
import { FaClock, FaMapMarkedAlt, FaHeadset } from "react-icons/fa";
import emailPhoto from "../../assets/login/email.svg";
import passwordPhoto from "../../assets/login/privacy.svg";
import Layout from "../../bootstrap/Layout";
import TextField from "../../bootstrap/TextField/index.jsx";
import { useRTLContext } from "../../components/RTLProvider";
import languageData from "../../lib/lang.config.json";
import { fetchPassengerInfo } from "../../helpers/safeAuthFetch";
import { completeSocialSession } from "../../helpers/socialAuth";
import SocialAuthButtons from "../../components/Ui/SocialAuthButtons";
import { notifyAuthChanged, syncPushIfPermitted } from "../../services/pushNotifications";
import {
  AuthSplitWrapper,
  FormPanel,
  FormPanelInner,
  AuthTabs,
  AuthTab,
  Form,
  FormHeader,
  FormSubHeader,
  InputField,
  Extra,
  CheckBox,
  RememberMe,
  ForgetPasswordLink,
  SubmitButton,
  SignupPrompt,
  SingupLink,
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
  InfoMessage,
} from "./Login.styles.js";

export const Login = () => {
  const { isRTL } = useRTLContext();
  const { webSettingData } = useSelector((state) => state.busLists);
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const [passwordType, setPasswordType] = useState(true);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  const history = useHistory();
  const location = useLocation();

  const [values, setValues] = useState({
    userid: "",
    password: "",
    facebookToken: "",
  });

  // Handle redirect from booking (is_exist === 0)
  useEffect(() => {
    if (location.state?.fromBooking) {
      // Pre-fill email if available
      if (location.state?.email) {
        setValues(prev => ({
          ...prev,
          userid: location.state.email
        }));
      }

      // Show toast notification
      toast.info(
        languageData?.booking_login_toast_message?.[webSettingData?.language || "en"] ||
          "Please login to access your booking. Your username is the email you entered while booking.",
        {
        autoClose: 6000,
        }
      );
    }
  }, [location.state, webSettingData?.language]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validateEmail = (email) => {
      return String(email)
        .toLowerCase()
        .match(
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );
    };

    const formData = new FormData();
    formData.append("userid", values?.userid);
    formData.append("password", values?.password);

    if (validateEmail(values?.userid)) {
      formData.append("type", "email");
    } else {
      formData.append("type", "mobile");
    }

    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/login`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (result?.status === "success") {
      localStorage.setItem("token", result?.data);
      try {
        const profile = await fetchPassengerInfo(result?.data);
        if (profile) {
          localStorage.setItem("userProfileInfo", JSON.stringify(profile));
        }
      } catch (error) {
        console.warn("Profile load after login failed", error);
      }
      syncPushIfPermitted().catch(() => {});
      notifyAuthChanged();

      if (location.state?.update === true) {
        history.goBack();
      } else {
        window.location.href = "/tickets";
      }
    } else {
      toast.error(result?.message);
    }
  };

  const handleSocialSuccess = async (result) => {
    if (!result?.token) return;
    await completeSocialSession(result.token);
    if (location.state?.update === true) {
      history.goBack();
    } else {
      window.location.href = "/tickets";
    }
  };

  const handlePassord = () => {
    setPasswordType((prevState) => !prevState);
  };

  const lang = webSettingData?.language || "en";
  const themeColor = webSettingData?.buttoncolor || "#2563eb";
  const themeLight = webSettingData?.buttoncolorhover || "#3b82f6";

  return (
    <Layout
      title={languageData?.seo_login_title?.[lang] || "Login - BusValley"}
      description={languageData?.seo_login_description?.[lang] || "Securely log in to your BusValley account to manage your bus bookings, view ticket history, and update your profile."}
      keywords="busvalley login, sign in, manage bookings"
      userProfileInfo={userProfileInfo}
    >
      <AuthSplitWrapper>
        <FormPanel style={{ "--brand-color": themeColor, "--brand-color-light": themeLight }}>
          <FormPanelInner>
            <AuthTabs>
              <AuthTab to="/login" className="active">
                {languageData?.auth_login_tab?.[lang] || "Login"}
              </AuthTab>
              <AuthTab to="/signup">
                {languageData?.auth_register_tab?.[lang] || "Register"}
              </AuthTab>
            </AuthTabs>

            <Form onSubmit={handleSubmit}>
              <FormHeader>
                {languageData?.login_page_welcome_back?.[lang] || "Hello! Welcome back"}
              </FormHeader>
              <FormSubHeader>
                {languageData?.login_page_subtitle?.[lang] || "Please sign in with your email or phone to continue."}
              </FormSubHeader>

              {location.state?.fromBooking && (
                <InfoMessage>
                  <strong>{languageData?.booking_login_alert_title?.[lang] || "Important"}</strong>
                  <p>
                    <strong>{languageData?.booking_login_username_label?.[lang] || "Your username:"}</strong>{" "}
                    {location.state?.email ||
                      (languageData?.booking_login_username_fallback?.[lang] ||
                        "the email you entered while booking")}
                  </p>
                  <p>
                    {languageData?.booking_login_reset_instruction_prefix?.[lang] ||
                      "For your password, click"}{" "}
                    <ForgetPasswordLink
                      to={{
                        pathname: "/forgotpassword",
                        state: {
                          fromBooking: true,
                          email: location.state?.email || "",
                        },
                      }}
                    >
                      {languageData?.booking_login_reset_link_text?.[lang] || "Reset Password"}
                    </ForgetPasswordLink>
                    .
                  </p>
                </InfoMessage>
              )}

              <InputField>
                <label htmlFor="login-userid">{languageData?.login_page_email_input?.[lang] || "Email or Phone"}</label>
                <TextField
                  id="login-userid"
                  img={emailPhoto}
                  type="text"
                  placeholder={languageData?.login_page_email_input?.[lang]}
                  alt={languageData?.login_email_icon_alt?.[lang] || "Email icon"}
                  onChange={handleChange}
                  name="userid"
                  value={values.userid}
                />
              </InputField>
              <InputField style={{ position: "relative" }} className={isRTL ? "rtl" : ""}>
                <label htmlFor="login-password">{languageData?.login_page_password_input?.[lang] || "Password"}</label>
                <TextField
                  id="login-password"
                  name="password"
                  img={passwordPhoto}
                  type={passwordType ? "password" : "text"}
                  placeholder={languageData?.login_page_password_input?.[lang]}
                  alt={languageData?.login_password_icon_alt?.[lang] || "Password"}
                  onChange={handleChange}
                />
                <svg
                  onClick={handlePassord}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  data-eye
                  aria-hidden
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </InputField>
              <Extra>
                <CheckBox>
                  <input type="checkbox" id="scales" name="scales" />
                  <RememberMe htmlFor="scales">
                    {languageData?.login_page_checkbox_text?.[lang]}
                  </RememberMe>
                </CheckBox>
                <ForgetPasswordLink to="/forgotpassword">
                  {languageData?.login_page_forgot_password_link_text?.[lang]}
                </ForgetPasswordLink>
              </Extra>
              <SubmitButton
                type="submit"
                btntextcolor={webSettingData?.buttontextcolor || "white"}
              >
                {languageData?.login_page_submit_button?.[lang]}
              </SubmitButton>
            </Form>

            <SocialAuthButtons
              lang={lang}
              languageData={languageData}
              themeColor={themeColor}
              buttonTextColor={webSettingData?.buttontextcolor || "white"}
              isRTL={isRTL}
              onSuccess={handleSocialSuccess}
            />

            <SignupPrompt>
              {languageData?.login_page_question_text?.[lang]}
              <SingupLink to="/signup">
                {languageData?.login_page_sign_up_link_text?.[lang]}
              </SingupLink>
            </SignupPrompt>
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
export default Login;
