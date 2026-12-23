import React, { useEffect, useState, memo, useMemo } from "react";
import { useSelector } from "react-redux";
import "slick-carousel/slick/slick.css";
import nextIcon from "../../../assets/images/next.svg";
import Container from "../../../bootstrap/Container/";
import languageData from "../../../lib/lang.config.json";
import { NextArrow, PrevArrow } from "../Arrow/index.js";
import Card from "../Card/index.jsx";
import CardSkeleton from "../Card/CardSkeleton";
import SectionHeader from "../SectionHeader/";
import { InnerBlogCard, StyledSlider, Wrapper } from "./Blog.styles.js";

const Blog = memo(() => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [header, setHeader] = useState(null);
  const [blogData, setBlogData] = useState([]);
  const [loading, setLoading] = useState(true);

  const getBlogHeader = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_DOMAIN}/cms`);
      const result = await response.json();
      if (result.status === "success" && result.data && result.data.length > 0) {
        setHeader(result.data[0]);
      }
    } catch (error) {
      console.error("Blog header error", error);
    }
  };

  const getBlogContent = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_DOMAIN}/blogs`);
      const result = await response.json();
      if (result.status === "success" && result.data) {
        setBlogData(result.data);
      }
    } catch (error) {
      console.error("Blog content error", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    getBlogHeader();
    getBlogContent();
  }, [webSettingData?.language]); // Add language dependency

  // Memoize slider settings to prevent recreation on each render
  const settings = useMemo(() => ({
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    initialSlide: 0,
    arrow: true,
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
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true,
          dots: false,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          initialSlide: 2,
        },
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  }), []);

  return (
    <Wrapper id="blog">
      <Container>
        <SectionHeader
          header={
            header?.title ||
            languageData?.blog_section_title[webSettingData?.language]
          }
          subHeader={
            header?.sub_title ||
            languageData?.blog_section_subtitle[webSettingData?.language]
          }
        />
        <StyledSlider {...settings}>
          {loading
            ? [1, 2, 3].map((i) => (
              <div key={i}>
                <InnerBlogCard>
                  <CardSkeleton />
                </InnerBlogCard>
              </div>
            ))
            : blogData?.map((item) => (
              <div key={item.id}>
                <InnerBlogCard>
                  <Card
                    item={item}
                    headerLength="40"
                    descriptaionLength="60"
                    url={`/blog/details/${item?.id}`}
                    id={item?.id}
                  />
                </InnerBlogCard>
              </div>
            ))}
        </StyledSlider>
      </Container>
    </Wrapper>
  );
});

Blog.displayName = 'Blog';

export default Blog;
