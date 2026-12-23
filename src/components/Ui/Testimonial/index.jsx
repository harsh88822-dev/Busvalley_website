import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick.css";
import nextIcon from "../../../assets/images/next.svg";
import Container from "../../../bootstrap/Container/";
import languageData from "../../../lib/lang.config.json";
import { NextArrow, PrevArrow } from "../Arrow/index.js";
import SectionHeader from "../SectionHeader/";
import { resolveAssetUrl } from "../../../helpers/getOptimizedUrl";
import {
  Card,
  CompanyStatus,
  Descreption,
  ImageWrapper,
  Name,
  Person,
  PersonImg,
  StyledSlider,
  TestimonialCard,
  TestimonialWrapper,
} from "./Testimonial.styles.js";

const Testimonial = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [header, setHeader] = useState(null);
  const [testimonialData, setTestimonialData] = useState([]);

  const getTestimonialHeader = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_DOMAIN}/testiimonial`
      );
      const result = await response.json();
      if (result.status === "success" && result.data && result.data.length > 0) {
        setHeader(result.data[0]);
      }
    } catch (error) {
      console.error("Testimonial header error", error);
    }
  };

  const getTestimonialContent = async () => {
    const response = await fetch(
      `${process.env.REACT_APP_API_DOMAIN}/comments`
    );
    const result = await response.json();
    setTestimonialData(result?.data);
  };

  useEffect(() => {
    try {
      getTestimonialHeader();
      getTestimonialContent();
      return () => {
        setHeader(null);
        setTestimonialData([]);
      };
    } catch (error) {
      console.log("testmonial error", error);
    }
  }, [webSettingData?.language]); // Add language dependency

  const settings = {
    dots: true,
    arrows: true,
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
    infinite: true,
    speed: 800,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    pauseOnHover: true,

    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 720,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  return (
    <TestimonialWrapper>
      <Container>
        <SectionHeader
          header={
            header?.title ||
            languageData?.testimonial_section_title[webSettingData?.language]
          }
          subHeader={
            header?.sub_title ||
            languageData?.testimonial_section_subtitle[
            webSettingData?.language
            ]
          }
        />
        <StyledSlider {...settings} bodercolor={webSettingData?.buttoncolor}>
          {testimonialData?.map((item) => (
            <Card key={item.id}>
              <TestimonialCard hoverColor={webSettingData?.buttoncolor}>
                <Person>
                  <ImageWrapper>
                    <PersonImg
                      src={resolveAssetUrl(item?.image)}
                      alt={item?.name || languageData?.profile_photo_alt?.[webSettingData?.language] || "Profile"}
                      loading="lazy"
                    />
                  </ImageWrapper>
                  <div>
                    <Name>{item?.person_name}</Name>
                    <CompanyStatus>{item?.person_detail}</CompanyStatus>
                  </div>
                </Person>

                <Descreption str={item?.description} number="200" />
              </TestimonialCard>
            </Card>
          ))}
        </StyledSlider>
      </Container>
    </TestimonialWrapper>
  );
};

export default Testimonial;
