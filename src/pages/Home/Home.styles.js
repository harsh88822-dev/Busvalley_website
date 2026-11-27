import styled from "styled-components";

export const HeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 2;
`;
export const HeroArea = styled.div`
  position: relative;
  overflow: visible;
  margin-bottom: clamp(20px, 4vw, 40px);
  width: 100%;
  box-sizing: border-box;

  @media (max-width: 992px) {
    margin-bottom: clamp(15px, 3vw, 30px);
    display: flex;
    flex-direction: column;
    align-items: center;
  }
`;
export const SearchFromArea = styled.div`
  max-width: 1200px;
  width: 100%;
  left: 0;
  right: 0;
  position: absolute;
  bottom: -40px;
  margin: 0 auto;
  z-index: 10;
  padding: 0 40px;
  box-sizing: border-box;

  @media (max-width: 1024px) {
    padding: 0 20px;
  }

  @media (max-width: 768px) {
    padding: 12px 16px;
    position: relative;
    bottom: unset;
    left: unset;
    right: unset;
    transform: unset;
    margin: -140px auto 0;
    z-index: 10;
    width: 100%;
    max-width: 560px;
    display: flex;
    justify-content: center;
  }

  @media (max-width: 480px) {
    max-width: 100%;
    padding: 12px 14px;
  }
`;
