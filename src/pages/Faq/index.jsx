import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Container from "../../bootstrap/Container";
import PageContent from "../../components/Ui/PageContent";
import Layout from "./../../bootstrap/Layout/index";
import {
  HeroHeader,
  HeroSubHeader,
  HeroTextWrapper,
  HeroWrapper,
} from "../../components/Ui/Hero/Hero.styles";

import languageData from "../../lib/lang.config.json";

const Faq = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [faqDetails, setFaqDetails] = useState(null);
  const [faqQuestion, setFaqQuestion] = useState(null);
  const [heroData, setHeroData] = useState(null);
  const [userProfileInfo, setUserProfileInfo] = useState(null);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  const getFAQHeading = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/pages/faqpage`
      );
      const result = await response.json();
      setFaqDetails(result?.data);
    } catch (error) {
      console.log("FAQ heading error", error);
    }
  };

  const getFAQQuestion = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/pages/question`
      );
      const result = await response.json();
      setFaqQuestion(result?.data);
    } catch (error) {
      console.log("FAQ question error", error);
    }
  };

  const getHeroData = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/frontend/hero`
      );
      const result = await response.json();
      if (result?.status === "success" && result?.data && result.data.length > 0) {
        setHeroData(result.data[0]);
      }
    } catch (error) {
      console.error("Hero data error", error);
    }
  };

  useEffect(() => {
    getFAQHeading();
    getFAQQuestion();
    getHeroData();
  }, []);

  return (
    <Layout
      title={languageData?.seo_faq_title?.[webSettingData?.language] || "FAQ - BusValley"}
      description={languageData?.seo_faq_description?.[webSettingData?.language] || "Find answers to frequently asked questions about booking bus tickets, cancellations, payments, and more at BusValley."}
      keywords="bus booking faq, busvalley help, ticket cancellation help"
      userProfileInfo={userProfileInfo}
    >
      {heroData && (
        <HeroWrapper img={heroData?.image}>
          <Container>
            <HeroTextWrapper>
              {heroData?.title && (
                <HeroHeader>{heroData?.title}</HeroHeader>
              )}
              {heroData?.sub_title && (
                <HeroSubHeader>{heroData?.sub_title}</HeroSubHeader>
              )}
            </HeroTextWrapper>
          </Container>
        </HeroWrapper>
      )}
      <PageContent content={faqDetails} faqQuestion={faqQuestion} hideHero={true} />
    </Layout>
  );
};

export default Faq;
