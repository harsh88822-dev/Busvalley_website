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
          {isHome && heroData ? (
            <>
              <HeroHeader>{heroData?.title}</HeroHeader>
              <HeroSubHeader>{heroData?.sub_title}</HeroSubHeader>
            </>
          ) : (
            <>
              <HeroHeader>{languageData?.hero_title[webSettingData?.language]}</HeroHeader>
              <HeroSubHeader>{languageData?.hero_subtitle[webSettingData?.language]}</HeroSubHeader>
            </>
          )}
        </HeroTextWrapper>
      </Container>
    </HeroWrapper>
  );
});

Hero.displayName = 'Hero';

export default Hero;
