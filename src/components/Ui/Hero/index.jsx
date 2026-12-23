import { useEffect, useState, memo } from "react";
import { getOptimizedUrl } from "../../../helpers/getOptimizedUrl";
import { useSelector } from "react-redux";
import { useHistory } from "react-router";
import Container from "../../../bootstrap/Container/";
import languageData from "../../../lib/lang.config.json";
import {
  HeroHeader,
  HeroSubHeader,
  HeroTextWrapper,
  HeroWrapper,
} from "./Hero.styles.js";

const Hero = memo(({ img, ...styles }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [heroData, setHeroData] = useState(null);
  const history = useHistory();
  const isHome = history.location.pathname === "/";
  const lang = webSettingData?.language || "en";
  const heroTitle =
    lang === "en"
      ? heroData?.title || languageData?.hero_title?.en
      : languageData?.hero_title?.[lang] || heroData?.title;
  const heroSubtitle =
    lang === "en"
      ? heroData?.sub_title || languageData?.hero_subtitle?.en
      : languageData?.hero_subtitle?.[lang] || heroData?.sub_title;

  const getHeroData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_DOMAIN}/hero`);
      const result = await response.json();
      if (result.status === "success" && result.data && result.data.length > 0) {
        setHeroData(result.data[0]);
      }
    } catch (error) {
      console.error("hero error", error);
    }
  };

  useEffect(() => {
    getHeroData();
    return () => {
      setHeroData(null);
    };
  }, []);

  // Preload LCP image (same URL as hero background from API/props – no data change)
  useEffect(() => {
    const rawSrc = heroData?.image || img;
    const src = rawSrc ? getOptimizedUrl(rawSrc, 1600) : null;
    if (!src || typeof document === "undefined") return;
    const id = "hero-preload";
    let link = document.getElementById(id);
    if (link) link.remove();
    link = document.createElement("link");
    link.id = id;
    link.rel = "preload";
    link.as = "image";
    link.href = src;
    document.head.appendChild(link);
    return () => {
      document.getElementById(id)?.remove();
    };
  }, [heroData?.image, img]);

  return (
    <HeroWrapper img={heroData?.image ? getOptimizedUrl(heroData.image, 1600) : img} {...styles}>
      <Container>
        <HeroTextWrapper>
          {isHome ? (
            <>
              <HeroHeader>{heroTitle}</HeroHeader>
              <HeroSubHeader>{heroSubtitle}</HeroSubHeader>
            </>
          ) : (
            <>
              <HeroHeader>{languageData?.hero_title[lang]}</HeroHeader>
              <HeroSubHeader>{languageData?.hero_subtitle[lang]}</HeroSubHeader>
            </>
          )}
        </HeroTextWrapper>
      </Container>
    </HeroWrapper>
  );
});

Hero.displayName = 'Hero';

export default Hero;
