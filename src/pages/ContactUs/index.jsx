import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaEnvelope, FaMapMarkerAlt, FaPhone } from "react-icons/fa";
import Container from "../../bootstrap/Container";
import languageData from "../../lib/lang.config.json";
import Layout from "../../bootstrap/Layout/index";
import {
  HeroHeader,
  HeroSubHeader,
  HeroTextWrapper,
  HeroWrapper,
} from "../../components/Ui/Hero/Hero.styles";
import {
  ContactCard,
  ContactCardsList,
  ContactCardDiv,
  ContactContent,
  ContactIcon,
  ContactLabel,
  ContactValue,
  FieldGroup,
  FieldRow,
  Form,
  FormSubtitle,
  FormTitle,
  InnerBody,
  Label,
  LeftSide,
  Message,
  RightSide,
  RightSideTitle,
  SingleInput,
  SubmitBtn,
  Wrapper,
} from "./ContactUs.styles";

const ContactUs = () => {
  const { webSettingData, contactInfoData } = useSelector(
    (state) => state.busLists
  );
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [values, setValues] = useState({
    name: "",
    subject: "",
    message: "",
    mobile: "",
  });
  const [nameError, setNameError] = useState(true);
  const [subjectError, setSubjectError] = useState(true);
  const [heroData, setHeroData] = useState(null);

  const lang = webSettingData?.language || "en";

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/frontend/hero`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.status === "success" && data?.data?.length > 0) {
          setHeroData(data.data[0]);
        }
      })
      .catch(() => {});
  }, []);

  const handleNameBlur = (e) => {
    const { value } = e.target;
    const regex = /^[a-zA-Z\s]+$/;
    if (value && !value.match(regex)) {
      toast.error(
        languageData?.contact_name_letters_only_error?.[lang] ||
          "Name must contain only letters"
      );
      setNameError(false);
      return;
    }
    setNameError(true);
  };

  const handleSubjectBlur = (e) => {
    const { value } = e.target;
    const regex = /^[a-zA-Z\s]+$/;
    if (value && !value.match(regex)) {
      toast.error(
        languageData?.contact_subject_letters_only_error?.[lang] ||
          "Subject must contain only letters"
      );
      setSubjectError(false);
      return;
    }
    setSubjectError(true);
  };

  const isValidMobileNumber = (mobile) => /^0\d{10}$/.test(mobile);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nameError || !subjectError) return;

    const mobileClean = values?.mobile?.replace(/\s/g, "").replace(/-/g, "") || "";
    if (!isValidMobileNumber(mobileClean)) {
      toast.error(
        languageData?.contact_phone_format_error?.[lang] ||
          "Phone number must be 11 digits and start with 0"
      );
      return;
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.append("name", values?.name);
    formData.append("subject", values?.subject);
    formData.append("message", values?.message);
    formData.append("mobile", mobileClean);

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/inquiries/create`,
        { method: "POST", body: formData }
      );
      const result = await response.json();
      if (result?.status === "success") {
        toast.success(
          languageData?.contact_success_toast?.[lang] || "Message sent successfully"
        );
        setValues({ name: "", subject: "", message: "", mobile: "" });
      } else {
        toast.error(
          result?.message ||
            result?.status ||
            languageData?.common_something_went_wrong?.[lang] ||
            "Something went wrong"
        );
      }
    } catch (error) {
      toast.error(
        languageData?.contact_send_failed_error?.[lang] ||
          "Failed to send message. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout
      title={languageData?.seo_contact_title?.[lang] || "Contact Us - BusValley"}
      description={
        languageData?.seo_contact_description?.[lang] ||
        "Get in touch with BusValley for any queries, support, or feedback."
      }
      keywords="contact busvalley, bus booking support, customer service"
      userProfileInfo={userProfileInfo}
    >
      <Wrapper>
        {heroData && (
          <HeroWrapper img={heroData?.image}>
            <Container>
              <HeroTextWrapper>
                <HeroHeader>
                  {languageData?.contact_page_hero_title?.[lang] || "Contact Us"}
                </HeroHeader>
                <HeroSubHeader>
                  {languageData?.contact_page_hero_subtitle?.[lang] ||
                    "We'd love to hear from you"}
                </HeroSubHeader>
              </HeroTextWrapper>
            </Container>
          </HeroWrapper>
        )}

        <Container>
          <InnerBody>
            <LeftSide>
              <FormTitle>
                {languageData?.contact_form_title?.[lang] || "Send a message"}
              </FormTitle>
              <FormSubtitle>
                {languageData?.contact_form_subtitle?.[lang] ||
                  "Fill out the form and we'll get back to you shortly."}
              </FormSubtitle>
              <Form onSubmit={handleSubmit}>
                <FieldRow>
                  <FieldGroup>
                    <Label htmlFor="contact-name">
                      {languageData?.contact_placeholder_name?.[lang] || "Full name"} *
                    </Label>
                    <SingleInput
                      id="contact-name"
                      type="text"
                      placeholder={languageData?.contact_placeholder_name?.[lang] || "Full name"}
                      value={values?.name}
                      onChange={(e) =>
                        setValues({ ...values, name: e.target.value })
                      }
                      onBlur={handleNameBlur}
                      required
                      $themeColor={webSettingData?.buttoncolor}
                    />
                  </FieldGroup>
                  <FieldGroup>
                    <Label htmlFor="contact-mobile">
                      {languageData?.contact_placeholder_mobile?.[lang] || "Phone number"} *
                    </Label>
                    <SingleInput
                      id="contact-mobile"
                      type="tel"
                      placeholder={languageData?.contact_placeholder_mobile?.[lang] || "Phone number"}
                      value={values?.mobile}
                      onChange={(e) =>
                        setValues({ ...values, mobile: e.target.value })
                      }
                      inputMode="numeric"
                      pattern="0[0-9]{10}"
                      minLength={11}
                      maxLength={11}
                      required
                      $themeColor={webSettingData?.buttoncolor}
                    />
                  </FieldGroup>
                </FieldRow>
                <FieldGroup>
                  <Label htmlFor="contact-subject">
                    {languageData?.contact_placeholder_subject?.[lang] || "Subject"} *
                  </Label>
                  <SingleInput
                    id="contact-subject"
                    type="text"
                    placeholder={languageData?.contact_placeholder_subject?.[lang] || "Subject"}
                    value={values?.subject}
                    onChange={(e) =>
                      setValues({ ...values, subject: e.target.value })
                    }
                    onBlur={handleSubjectBlur}
                    required
                    $themeColor={webSettingData?.buttoncolor}
                  />
                </FieldGroup>
                <FieldGroup>
                  <Label htmlFor="contact-message">
                    {languageData?.contact_placeholder_message?.[lang] || "Your message"} *
                  </Label>
                  <Message
                    id="contact-message"
                    rows={5}
                    placeholder={languageData?.contact_placeholder_message?.[lang] || "Your message"}
                    value={values?.message}
                    onChange={(e) =>
                      setValues({ ...values, message: e.target.value })
                    }
                    required
                    $themeColor={webSettingData?.buttoncolor}
                  />
                </FieldGroup>
                <SubmitBtn
                  type="submit"
                  disabled={submitting}
                  $bgColor={webSettingData?.buttoncolor}
                  $textColor={webSettingData?.buttontextcolor}
                >
                  {submitting
                    ? "..."
                    : languageData?.contact_btn_send?.[lang] || "Send message"}
                </SubmitBtn>
              </Form>
            </LeftSide>

            <RightSide>
              <RightSideTitle>
                {languageData?.contact_info_title?.[lang] ||
                  languageData?.conact_us_page_title?.[lang] ||
                  "Get in touch"}
              </RightSideTitle>

              <ContactCardsList>
                {contactInfoData?.address && (
                  <ContactCardDiv>
                    <ContactIcon $themeColor={webSettingData?.buttoncolor}>
                      <FaMapMarkerAlt />
                    </ContactIcon>
                    <ContactContent>
                      <ContactLabel>
                        {languageData?.contact_address_label?.[lang] || "Address"}
                      </ContactLabel>
                      <ContactValue>{contactInfoData.address}</ContactValue>
                    </ContactContent>
                  </ContactCardDiv>
                )}

                {contactInfoData?.email && (
                  <ContactCard href={`mailto:${contactInfoData.email}`}>
                    <ContactIcon $themeColor={webSettingData?.buttoncolor}>
                      <FaEnvelope />
                    </ContactIcon>
                    <ContactContent>
                      <ContactLabel>
                        {languageData?.conact_us_page_email_title?.[lang]?.replace(":", "") || "Email"}
                      </ContactLabel>
                      <ContactValue style={{ color: webSettingData?.buttoncolor || '#3b82f6', fontWeight: 500 }}>
                        {contactInfoData.email}
                      </ContactValue>
                    </ContactContent>
                  </ContactCard>
                )}

                {contactInfoData?.contact && (
                  <ContactCardDiv>
                    <ContactIcon $themeColor={webSettingData?.buttoncolor}>
                      <FaPhone />
                    </ContactIcon>
                    <ContactContent>
                      <ContactLabel>
                        {languageData?.conact_us_page_phone_title?.[lang]?.replace(":", "") || "Phone"}
                      </ContactLabel>
                      <ContactValue>{contactInfoData.contact}</ContactValue>
                    </ContactContent>
                  </ContactCardDiv>
                )}
              </ContactCardsList>
            </RightSide>
          </InnerBody>
        </Container>
      </Wrapper>
    </Layout>
  );
};

export default ContactUs;
