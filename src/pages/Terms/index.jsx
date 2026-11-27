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

const Terms = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [termsDetails, setTermsDetails] = useState(null);
  const [heroData, setHeroData] = useState(null);
  const [userProfileInfo, setUserProfileInfo] = useState(null);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  const getTermsAndContionContent = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/pages/termspage`
      );
      const result = await response.json();
      setTermsDetails(result?.data);
    } catch (error) {
      console.log("Terms and condition error", error);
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
    getTermsAndContionContent();
    getHeroData();
  }, []);

  return (
    <Layout
      title={languageData?.seo_terms_title?.[webSettingData?.language] || "Terms and Conditions - BusValley"}
      description={languageData?.seo_terms_description?.[webSettingData?.language] || "Review the BusValley Terms and Conditions for using our bus booking platform and services."}
      keywords="terms and conditions, user agreement, BusValley terms"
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
      <PageContent content={termsDetails} hideHero={true} />
    </Layout>
  );
};

export default Terms;
