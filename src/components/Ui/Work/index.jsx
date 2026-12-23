import { useEffect, useState, memo, useMemo } from "react";
import { useSelector } from "react-redux";
import "slick-carousel/slick/slick.css";
import nextIcon from "../../../assets/images/next.svg";
import Container from "../../../bootstrap/Container";
import languageData from "../../../lib/lang.config.json";
import { NextArrow, PrevArrow } from "../Arrow/index.js";
import SectionHeader from "../SectionHeader/";
import { resolveAssetUrl } from "../../../helpers/getOptimizedUrl";
import {
  PartnerCard,
  PartnerLogo,
  PartnerName,
} from "../../../pages/AllWork/AllWork.styles";
import { InnerWrapper, InnerWorkCard, PartnerCardSkeleton, StyledSlider } from "./Work.styles.js";

const Work = memo(() => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [header, setHeader] = useState(null);
  const [articale, setArticale] = useState([]);
  const [loading, setLoading] = useState(true);

  const getWorkHeader = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_DOMAIN}/work`);
      const result = await response.json();
      if (result.status === "success" && result.data && result.data.length > 0) {
        setHeader(result.data[0]);
      }
    } catch (error) {
      console.error("work header error", error);
    }
  };

  const getWorkContent = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_DOMAIN}/work/articles`
      );
      const result = await response.json();
      if (result.status === "success" && result.data) {
        setArticale(result.data);
      }
    } catch (error) {
      console.error("work content error", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    getWorkHeader();
    getWorkContent();
  }, [webSettingData?.language]);

  // Memoize slider settings to prevent recreation on each render
  const settings = useMemo(() => ({
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 5,
    slidesToScroll: 1,
    initialSlide: 0,
    arrow: true,
    autoplay: true,
    autoplaySpeed: 2000,
    nextArrow: (
      <NextArrow
        img={nextIcon}
        alt={languageData?.carousel_arrow_alt?.[webSettingData?.language] || "Arrow"}
      />
    ),
    prevArrow: (
      <PrevArrow
        img={nextIcon}
        alt={languageData?.carousel_arrow_alt?.[webSettingData?.language] || "Arrow"}
      />
    ),
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true,
        },
      },
      {
        breakpoint: 992,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
        },
      },
    ],
  }), []);

  return (
    <InnerWrapper>
      <Container>
        <SectionHeader
          header={
            header?.title ||
            languageData?.work_section_title[webSettingData?.language]
          }
          subHeader={
            header?.sub_title ||
            languageData?.work_section_subtitle[webSettingData?.language]
          }
        />
        <StyledSlider {...settings}>
          {loading
            ? [1, 2, 3].map((i) => (
              <div key={i}>
                <InnerWorkCard>
                  <PartnerCardSkeleton />
                </InnerWorkCard>
              </div>
            ))
            : articale?.map((item) => (
              <div key={item?.id}>
                <InnerWorkCard>
                  <PartnerCard to={`/partners/${item?.id}`}>
                    <PartnerLogo src={resolveAssetUrl(item?.image)} alt={item?.title || "Partner logo"} loading="lazy" />
                    <PartnerName>{item?.title || ""}</PartnerName>
                  </PartnerCard>
                </InnerWorkCard>
              </div>
            ))}
        </StyledSlider>
      </Container>
    </InnerWrapper>
  );
});

Work.displayName = 'Work';

export default Work;
