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
const About = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [aboutDetails, setAboutDetails] = useState(null);
  const [heroData, setHeroData] = useState(null);
  const [userProfileInfo, setUserProfileInfo] = useState(null);

  const getAboutContent = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/pages/aboutpage`
      );
      const result = await response.json();
      setAboutDetails(result?.data);
    } catch (error) {
      console.log("About page error", error);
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
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  useEffect(() => {
    getAboutContent();
    getHeroData();
  }, []);

  return (
    <Layout
      title={languageData?.seo_about_title?.[webSettingData?.language] || "About Us - BusValley"}
      description={languageData?.seo_about_description?.[webSettingData?.language] || "Learn more about BusValley, our mission to simplify bus travel, and how we provide the best booking experience."}
      keywords="about busvalley, bus booking company, bus travel mission"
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
      <PageContent content={aboutDetails} hideHero={true} />
    </Layout>
  );
};

export default About;
