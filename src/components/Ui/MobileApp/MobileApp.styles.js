import styled from "styled-components";
import SinglePhoto from "../SinglePhoto";

export const Wrapper = styled.div`
  padding: clamp(1.5rem, 3vw, 2.5rem) 0;
  background-color: #ffffff;
  overflow-x: hidden;
  content-visibility: auto;
  contain-intrinsic-size: auto 320px;
`;
export const MobileWrapper = styled.div`
  padding: clamp(1rem, 2vw, 1.25rem) clamp(1rem, 4vw, 1.5rem);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: clamp(1rem, 2vw, 2%);
  align-items: center;
  max-width: 100%;
  box-sizing: border-box;

  @media (min-width: 769px) {
    grid-template-columns: 49% 49%;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    padding-left: 16px;
    padding-right: 16px;
  }
`;
export const LeftSide = styled.div`
  text-align: center;
  margin-bottom: clamp(0px, 2vw, 1.25rem);
  
  @media (min-width: 769px) {
    margin-bottom: 0;
  }
`;
export const Photo = styled(SinglePhoto)`
  width: 100%;
  max-width: clamp(200px, 35vw, 450px);
  height: auto;
  aspect-ratio: 450 / 420;
  display: block;
  margin: 0 auto;
  object-fit: contain;
`;
export const RightSide = styled.div`
  text-align: center;
  min-width: 0;
  max-width: 100%;

  @media (min-width: 769px) {
    text-align: left;
  }
`;
export const Details = styled.p`
  font-size: clamp(0.9rem, 1.6vw, 1.1rem);
  padding: clamp(0.5rem, 1vw, 1.25rem) 0;
  color: #555;
  line-height: 1.8;
  word-wrap: break-word;
  overflow-wrap: break-word;
  max-width: 100%;
`;
export const Header = styled.h3`
  font-size: clamp(2rem, 4vw, 2.5rem);
  font-weight: 700;
  margin: 0;
  color: #1b1b1b;
  line-height: 1.2;
  letter-spacing: -0.5px;
  word-wrap: break-word;
  overflow-wrap: break-word;
  max-width: 100%;
`;

export const SocialMedia = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: clamp(0.5rem, 1vw, 0.625rem);
  
  @media (min-width: 769px) {
    justify-content: flex-start;
  }
`;
export const SocialMediaImage = styled(SinglePhoto)`
  width: clamp(140px, 18vw, 180px);
  height: auto;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  cursor: pointer;

  &:hover {
    transform: translateY(-5px) scale(1.02);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
  }

  @media (max-width: 480px) {
    width: clamp(110px, 22vw, 150px);
  }
`;
