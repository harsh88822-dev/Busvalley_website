import styled from "styled-components";

export const HeroWrapper = styled.div`
  background-color: #1a1a2e;
  background-image: ${(props) =>
    props.img
      ? `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.6)), url(${props.img})`
      : 'linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.65))'};
  background-position: center center;
  background-repeat: no-repeat;
  background-size: cover;
  height: clamp(320px, 40vw, 450px);
  min-height: 320px;
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 768px) {
    height: 380px;
    min-height: unset;
    padding-bottom: 140px;
    box-sizing: border-box;
  }
`;
export const HeroTextWrapper = styled.div`
  color: white;
  text-align: center;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
  z-index: 2;
`;

export const HeroHeader = styled.h1`
  margin: 0;
  padding: 0;
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 800;
  text-align: center !important;
  line-height: 1.2;
  color: #ffffff;
  text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 0, 0, 0.5);
  letter-spacing: -0.5px;
`;

export const HeroSubHeader = styled.p`
  margin: 12px 0 0 0;
  padding: 0;
  text-align: center !important;
  font-size: clamp(0.9rem, 2vw, 1.1rem);
  font-weight: 400;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.95);
  text-shadow: 1px 1px 4px rgba(0, 0, 0, 0.7);
`;
