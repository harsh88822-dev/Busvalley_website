import Slider from "react-slick";
import styled from "styled-components";

export const Wrapper = styled.div`
  padding: clamp(1.5rem, 3vw, 2.5rem) clamp(1rem, 4vw, 1.5rem);
  background: #f8fafc;
  content-visibility: auto;
  contain-intrinsic-size: auto 400px;

  @media (max-width: 576px) {
    padding-left: 12px;
    padding-right: 12px;
  }
`;
export const InnerBlogCard = styled.div`
  margin: 0 0.75rem;
  height: 100%;
`;
export const StyledSlider = styled(Slider)`
  margin: 0 -0.75rem;

  .slick-track {
    display: flex;
  }
  .slick-slide {
    height: inherit;
  }
  .slick-slide > div {
    height: 100%;
  }

  .slick-prev {
    width: clamp(1.25rem, 2vw, 1.5625rem);
    height: clamp(1.25rem, 2vw, 1.5625rem);
    padding: clamp(0.125rem, 0.3vw, 0.1875rem);
    border-radius: 50%;
    cursor: pointer;
    position: absolute;
    top: 25%;
    background: white;
    z-index: 1;
    left: 12px;
    display: flex !important;
    align-items: center;
    justify-content: center;
    img {
      width: clamp(0.375rem, 0.8vw, 0.5rem);
      transform: rotate(180deg);
      display: block;
    }
    @media (min-width: 577px) {
      left: clamp(1rem, 2vw, 1.5rem);
    }
  }
  .slick-next {
    width: clamp(1.25rem, 2vw, 1.5625rem);
    height: clamp(1.25rem, 2vw, 1.5625rem);
    border-radius: 50%;
    padding: clamp(0.125rem, 0.3vw, 0.1875rem);
    cursor: pointer;
    position: absolute;
    top: 25%;
    background: white;
    z-index: 1;
    right: 12px;
    display: flex !important;
    align-items: center;
    justify-content: center;
    img {
      width: clamp(0.375rem, 0.8vw, 0.5rem);
      display: block;
    }
    @media (min-width: 577px) {
      right: clamp(1rem, 2vw, 1.5rem);
    }
  }
`;
