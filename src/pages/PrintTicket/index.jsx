import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import {
  HeroHeader,
  HeroSubHeader,
  HeroTextWrapper,
  HeroWrapper,
} from "../../components/Ui/Hero/Hero.styles";
import languageData from "../../lib/lang.config.json";
import { mergeBookingApiReturnLater } from "../../helpers/returnLater.js";
import { ticketTracking } from "../../redux/action/busAction";
import {
  Form,
  FormCard,
  Input,
  InputWrapper,
  Label,
  SubmitButton,
  Wrapper,
} from "./PrintTicket.styles";

const PrintTicket = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [ticketId, setTicketId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [heroData, setHeroData] = useState(null);
  const history = useHistory();
  const dispatch = useDispatch();
  const lang = webSettingData?.language || "en";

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedId = (ticketId || "").trim();
    if (!trimmedId) {
      toast.error(
        languageData?.print_ticket_enter_id?.[lang] || "Please enter your booking ID"
      );
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/bookingid/${trimmedId}`
      );
      const result = await response.json();
      if (result?.status === "success") {
        dispatch(
          ticketTracking(mergeBookingApiReturnLater(result?.data, result))
        );
        history.push("/ticket-traking");
      } else {
        toast.error(
          languageData?.print_ticket_error_not_found?.[lang] || "Ticket not found"
        );
      }
    } catch (err) {
      console.error("Print ticket error", err);
      toast.error(
        languageData?.print_ticket_error_generic?.[lang] || "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const pageTitle =
    languageData?.print_ticket_page_title?.[lang] ||
    languageData?.navigation_track_button?.[lang] ||
    "Print Ticket";
  const submitLabel =
    languageData?.print_ticket_submit?.[lang] || "Submit";

  const heroSubtitle = languageData?.print_ticket_hero_subtitle?.[lang];

  return (
    <Layout
      title={`${pageTitle} - ${webSettingData?.company_name || "BusValley"}`}
      description={languageData?.seo_tracking_title?.[lang] || "Print your bus ticket"}
      userProfileInfo={JSON.parse(localStorage.getItem("userProfileInfo"))}
    >
      {(heroData || pageTitle) && (
        <HeroWrapper img={heroData?.image}>
          <Container>
            <HeroTextWrapper>
              <HeroHeader>{pageTitle}</HeroHeader>
              <HeroSubHeader>{heroSubtitle}</HeroSubHeader>
            </HeroTextWrapper>
          </Container>
        </HeroWrapper>
      )}

      <Wrapper>
        <FormCard style={{ "--brand-color": webSettingData?.buttoncolor, "--brand-color-light": webSettingData?.buttoncolorhover }}>
          <Form onSubmit={handleSubmit}>
            <Label htmlFor="print-ticket-id">
              {languageData?.track_sub_title?.[lang] || "Ticket Booking Number:"}
            </Label>
            <InputWrapper>
              <Input
                type="text"
                id="print-ticket-id"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                placeholder={
                  languageData?.track_placeholder_booking_id?.[lang] ||
                  "Enter booking ID..."
                }
                disabled={submitting}
                autoComplete="off"
              />
              <SubmitButton type="submit" disabled={submitting}>
                {submitLabel}
              </SubmitButton>
            </InputWrapper>
          </Form>
        </FormCard>
      </Wrapper>
    </Layout>
  );
};

export default PrintTicket;
