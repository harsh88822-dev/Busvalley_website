import styled from "styled-components";
import SinglePhoto from "../../SinglePhoto";

export const Wrapper = styled.div`
  background: ${(props) => props.bgColor || "#0a0f1a"};
  color: white;
  font-size: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
`;

export const InnerFooterBottom = styled.div`
  padding: 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  @media (max-width: 922px) {
    flex-direction: column;
    gap: 14px;
    padding: 16px 0;
  }
`;

export const FooterBottomLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  @media (max-width: 922px) {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
`;

export const FooterLogo = styled(SinglePhoto)`
  cursor: pointer;
  height: 50px;
  width: auto;
  opacity: 0.9;
  transition: all 0.3s ease;

  &:hover {
    opacity: 1;
    transform: scale(1.02);
  }

  @media (max-width: 922px) {
    height: 38px;
  }
`;

export const CopyRight = styled.div`
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.875rem;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  @media (max-width: 922px) {
    text-align: center;
  }
`;

export const FooterBottomRight = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  flex-direction: ${(props) => (props.isRTL ? "row-reverse" : "row")};

  @media (max-width: 922px) {
    flex-direction: column;
    gap: 8px;
  }
`;

export const SocialMedia = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  li {
    padding: 0;
  }
`;

export const SocialImage = styled(SinglePhoto)`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  padding: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    background: rgba(59, 130, 246, 0.2);
    transform: translateY(-3px);
  }
`;

export const FollowTitle = styled.h4`
  margin: 0px;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.6);
  text-transform: capitalize;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  @media (max-width: 922px) {
    text-align: center;
  }
`;

export const SocialMediaLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    transform: translateY(-3px);
    box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
  }

  img {
    width: 18px;
    height: 18px;
    filter: brightness(0) invert(1);
    opacity: 0.8;
  }

  &:hover img {
    opacity: 1;
  }
`;
