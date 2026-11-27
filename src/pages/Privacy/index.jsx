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

function Privacy() {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [privacyDetails, setPrivacyDetails] = useState(null);
  const [heroData, setHeroData] = useState(null);
  const [userProfileInfo, setUserProfileInfo] = useState(null);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  const getPrivcyContent = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/pages/privacypage`
      );
      const result = await response.json();
      setPrivacyDetails(result?.data);
    } catch (error) {
      console.log("Privacy page error", error);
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
    getPrivcyContent();
    getHeroData();
  }, []);

  return (
    <Layout
      title={languageData?.seo_privacy_title?.[webSettingData?.language] || "Privacy Policy - BusValley"}
      description={languageData?.seo_privacy_description?.[webSettingData?.language] || "Read the BusValley Privacy Policy to understand how we collect, use, and protect your personal information."}
      keywords="privacy policy, data protection, BusValley privacy"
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
      <PageContent content={privacyDetails} hideHero={true} />
    </Layout>
  );
}

export default Privacy;
