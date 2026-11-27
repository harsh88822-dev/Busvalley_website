import styled from "styled-components";
import Slider from "react-slick";

/** Skeleton matching partners page card: same padding and logo area size */
export const PartnerCardSkeleton = styled.div`
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px 16px;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  &::before {
    content: "";
    display: block;
    width: 100%;
    max-width: 120px;
    height: 80px;
    background: #e2e8f0;
    border-radius: 8px;
    margin-bottom: 12px;
  }
  &::after {
    content: "";
    display: block;
    width: 80%;
    height: 16px;
    background: #e2e8f0;
    border-radius: 4px;
  }
`;

export const InnerWrapper = styled.div`
  padding: clamp(1.5rem, 3vw, 2.5rem) 0;
  background: #ffffff;
  content-visibility: auto;
  contain-intrinsic-size: auto 300px;
`;
/** Wrapper for each slide – same card size as partners page; gap matches Blog/Journy */
export const InnerWorkCard = styled.div`
  margin: 0 0.75rem;
  height: 100%;
  max-width: 200px;
  min-width: 160px;
`;

export const StyledSlider = styled(Slider)`
  position: relative;
  margin: 0 -0.75rem;

  .slick-list {
    margin: 0;
  }

  .slick-slide > div {
    padding: 0;
    height: 100%;
  }

  /* Override internal container display */
  .slick-track {
    display: flex;
  }
  
  .slick-slide {
    height: auto;
    display: flex;
    > div {
      flex: 1;
      display: flex;
      width: 100%;
    }
  }

  .slick-prev {
    width: clamp(1.25rem, 2vw, 1.5625rem);
    height: clamp(1.25rem, 2vw, 1.5625rem);
    padding: clamp(0.125rem, 0.3vw, 0.1875rem);
    border-radius: 50%;
    cursor: pointer;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: white;
    box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    z-index: 10;
    left: clamp(0.5rem, 1vw, 1rem);
    display: flex !important;
    align-items: center;
    justify-content: center;
    img {
      width: clamp(0.375rem, 0.8vw, 0.5rem);
      transform: rotate(180deg);
      display: block;
    }
    @media (max-width: 576px) {
      display: none !important;
    }
  }
  .slick-next {
    width: clamp(1.25rem, 2vw, 1.5625rem);
    height: clamp(1.25rem, 2vw, 1.5625rem);
    border-radius: 50%;
    padding: clamp(0.125rem, 0.3vw, 0.1875rem);
    cursor: pointer;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: white;
    box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    z-index: 10;
    right: clamp(0.5rem, 1vw, 0.9375rem);
    display: flex !important;
    align-items: center;
    justify-content: center;
    img {
      width: clamp(0.375rem, 0.8vw, 0.5rem);
      display: block;
    }
    @media (max-width: 576px) {
      display: none !important;
    }
  }
`;

