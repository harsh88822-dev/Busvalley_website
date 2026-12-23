import nextIcon from "../assets/images/next.svg";
import { NextArrow, PrevArrow } from "../components/Ui/Arrow";
import languageData from "./lang.config.json";

const carouselArrowAlt = () => {
  let lang = "en";
  try {
    lang = localStorage.getItem("lang") || "en";
  } catch (error) {
    lang = "en";
  }
  return languageData?.carousel_arrow_alt?.[lang] || "Arrow";
};

export const tripSettings = {
  lazyLoad: true,
  dots: false,
  arrows: true,
  infinite: true,
  speed: 500,
  slidesToShow: 4,
  initialSlide: 0,
  slidesToScroll: 1,
  arrow: true,
  nextArrow: <NextArrow img={nextIcon} alt={carouselArrowAlt()} />,
  prevArrow: <PrevArrow img={nextIcon} alt={carouselArrowAlt()} />,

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
};
