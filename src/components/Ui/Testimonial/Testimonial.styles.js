import Slider from "react-slick";
import styled from "styled-components";
import Truncate from "../../../bootstrap/Truncate";

export const TestimonialWrapper = styled.section`
  margin: clamp(1.5rem, 3vw, 2.5rem) 0;
  padding: clamp(1.5rem, 3vw, 2rem) 0;
  overflow: hidden;
  position: relative;
  z-index: 0;
`;

export const Descreption = styled(Truncate)`
  color: #555;
  font-size: clamp(0.9rem, 1.3vw, 1rem);
  line-height: 1.8;
  margin: 1rem 0 0;
  flex-grow: 1;
  font-style: italic;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  position: relative;
  
  &::before {
    content: '"';
    font-family: serif;
    font-size: 3rem;
    color: #eee;
    position: absolute;
    top: -20px;
    left: 50%;
    transform: translateX(-50%);
    line-height: 1;
    z-index: -1;
  }
`;
export const Card = styled.div`
  display: flex !important;
  height: 100%;
`;
export const TestimonialCard = styled.div`
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.04);
  padding: 2rem 1.5rem; /* Adjusted for squarer feel */
  margin: 10px;
  border-radius: 12px; /* Reduced from 24px for a more classic box shape */
  aspect-ratio: 1 / 1; /* Force square shape */
  height: auto;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center; 
  justify-content: center; /* Center content within the absolute square */
  text-align: center;
  background: white;
  transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid #f0f0f0;
  position: relative;
  
  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
    border-color: ${(props) => props.hoverColor || "#1976d2"};
  }

  @media (max-width: 768px) {
    padding: 2rem 1.25rem;
  }
`;
export const CardIcon = styled.svg`
  display: none; /* Replaced by CSS quote accent */
`;

export const Person = styled.div`
  display: flex;
  flex-direction: column; /* Profile on top */
  align-items: center;
  margin-bottom: 1rem;
  gap: 0.75rem;
`;

export const Name = styled.h5`
  margin: 0;
  font-size: clamp(0.875rem, 1.5vw, 1rem);
`;
export const CompanyStatus = styled.p`
  font-size: clamp(0.75rem, 1.3vw, 0.875rem);
  margin: 0;
  color: rgb(113, 108, 128);
`;
export const StyledSlider = styled(Slider)`
  margin: 0;
  padding: 0.5rem 0 2rem 0;
  
  .slick-track {
    display: flex;
    align-items: stretch;
    gap: 10px;
  }
  
  .slick-slide {
    height: auto;
    display: flex;
    justify-content: center;
    
    > div {
      width: 100%;
      height: 100%;
    }
  }
  
  .slick-list {
    overflow: visible;
    margin: 0 -10px;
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

  .slick-dots {
    bottom: -10px;
    display: flex !important;
    justify-content: center;
    list-style: none;
    padding: 0;
    margin: 0;
    
    li {
      margin: 0 5px;
      width: 10px;
      height: 10px;
      
      button {
        width: 10px;
        height: 10px;
        padding: 0;
        border-radius: 50%;
        background: #ddd;
        border: none;
        transition: all 0.3s ease;
        text-indent: -9999px;
        cursor: pointer;
        
        &:before {
          display: none;
        }
      }

      &.slick-active button {
        background: ${(props) => props.bodercolor || "#1976d2"};
        width: 25px;
        border-radius: 10px;
      }
    }
  }
`;
export const ImageWrapper = styled.div`
  width: 64px;
  height: 64px;
  margin: 0;
  flex-shrink: 0;
  border: 2px solid white;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  border-radius: 50%;
`;
export const PersonImg = styled.img`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: block;
  object-fit: cover;
`;
