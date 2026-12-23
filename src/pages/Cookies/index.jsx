import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Container from "../../bootstrap/Container";
import PageContent from "../../components/Ui/PageContent";
import Layout from "./../../bootstrap/Layout/index";
import languageData from "../../lib/lang.config.json";
import {
  HeroHeader,
  HeroSubHeader,
  HeroTextWrapper,
  HeroWrapper,
} from "../../components/Ui/Hero/Hero.styles";

const Cookies = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [cookiesDetails, setCookiesDetails] = useState(null);
  const [heroData, setHeroData] = useState(null);
  const [userProfileInfo, setUserProfileInfo] = useState(null);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  const getCokiesContent = async () => {
    try {
    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/pages/cookepage`
    );
    const result = await response.json();
    setCookiesDetails(result?.data);
    } catch (error) {
      console.log("Cookies page error", error);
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
    getCokiesContent();
    getHeroData();
  }, []);

  return (
    <Layout
      title={
        languageData?.footer_top_cookies_button?.[webSettingData?.language] ||
        "Cookies"
      }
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
      <PageContent content={cookiesDetails} hideHero={true} />
    </Layout>
  );
};

export default Cookies;
