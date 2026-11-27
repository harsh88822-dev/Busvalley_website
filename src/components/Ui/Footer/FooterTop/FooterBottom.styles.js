import styled from "styled-components";
import NavItem from "../../../../bootstrap/NavItem";
import Ul from "../../../../bootstrap/Ul";
import SinglePhoto from "../../SinglePhoto";

export const Wrapper = styled.div`
  background: ${(props) => props.bgColor || "#0f172a"};
  color: white;
  line-height: 1.6;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #3b82f6, #8b5cf6);
  }

  @media (max-width: 576px) {
    &::before {
      height: 2px;
    }
  }

  html[dir="rtl"] & {
    direction: rtl;
  }
`;

export const FooterBottomWrapper = styled.div`
  padding: 50px 0 30px;
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1.3fr;
  justify-content: space-between;
  align-items: flex-start;
  gap: 40px;
  text-align: left;

  @media (max-width: 992px) {
    grid-template-columns: 1fr 1fr;
    padding: 40px 0 25px;
    gap: 30px;
  }

  @media (max-width: 576px) {
    grid-template-columns: 1fr 1fr;
    gap: 16px 20px;
    padding: 20px 0 16px;
  }

  html[dir="rtl"] & {
    direction: rtl;
    text-align: right;
  }
`;

export const SectionTitle = styled.h4`
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #94a3b8;
  margin: 0 0 16px 0;
  position: relative;
  padding-bottom: 10px;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 30px;
    height: 2px;
    background: linear-gradient(90deg, #3b82f6, #8b5cf6);
    border-radius: 2px;
  }

  html[dir="rtl"] &::after {
    left: auto;
    right: 0;
    background: linear-gradient(90deg, #8b5cf6, #3b82f6);
  }

  @media (max-width: 576px) {
    font-size: 0.65rem;
    margin: 0 0 8px 0;
    padding-bottom: 6px;
    letter-spacing: 1px;
  }
`;

export const Address = styled.address`
  align-self: flex-start;
  font-size: 0.9rem;
  font-weight: 400;
  font-style: normal;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.7);

  @media (max-width: 576px) {
    font-size: 0.8rem;
    line-height: 1.5;
  }
`;

export const ContactItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;
  color: rgba(255, 255, 255, 0.75);
  font-size: 0.85rem;
  transition: color 0.3s ease;

  &:hover {
    color: #fff;
  }

  svg, .icon {
    width: 16px;
    height: 16px;
    color: #3b82f6;
    flex-shrink: 0;
    margin-top: 2px;
  }

  @media (max-width: 576px) {
    font-size: 0.7rem;
    margin-bottom: 4px;
    gap: 6px;
    
    svg, .icon {
      width: 12px;
      height: 12px;
    }
  }
`;

export const About = styled.div`
  align-self: flex-start;
`;

export const InnerAbout = styled(Ul)`
  margin: 0;
  padding: 0;
  font-size: 0.9375rem;
  font-weight: 400;
  flex-direction: column;
`;

export const CommonNavItem = styled(NavItem)`
  list-style: none;
  text-transform: capitalize;
  margin-bottom: 10px;

  a {
    text-decoration: none;
    color: rgba(255, 255, 255, 0.7);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 0.9rem;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    position: relative;
    padding-left: 0;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      bottom: -2px;
      width: 0;
      height: 1px;
      background: linear-gradient(90deg, #3b82f6, #8b5cf6);
      transition: width 0.3s ease;
    }

    &:hover {
      color: #fff;
      transform: translateX(6px);

      &::before {
        width: 100%;
      }
    }
  }

  html[dir="rtl"] & a {
    &::before {
      left: auto;
      right: 0;
    }
    &:hover {
      transform: translateX(-6px);
    }
  }

  @media (max-width: 576px) {
    margin-bottom: 4px;
    
    a {
      font-size: 0.75rem;
      
      &:hover {
        transform: translateX(0);
      }
    }
    html[dir="rtl"] & a:hover {
      transform: translateX(0);
    }
  }
`;

export const Privacy = styled.div`
  align-self: flex-start;
`;

export const InnerPrivacy = styled(Ul)`
  margin: 0;
  padding: 0;
  font-size: 0.9375rem;
  font-weight: 400;
  flex-direction: column;
`;

export const Download = styled.div`
  align-self: flex-start;
  position: relative;

  @media (max-width: 576px) {
    width: 100%;
  }
`;

export const FooterIcon = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;

  a {
    cursor: pointer;
    display: block;
    width: 120px;
    height: 36px;
    border-radius: 6px;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 15px rgba(59, 130, 246, 0.3);
    }
  }

  @media (max-width: 576px) {
    flex-direction: row;
    gap: 6px;
    
    a {
      width: 90px;
      height: 28px;
    }
  }
`;

export const DownloadHeader = styled.h5`
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #94a3b8;
  margin: 0 0 16px 0;
  position: relative;
  padding-bottom: 10px;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 30px;
    height: 2px;
    background: linear-gradient(90deg, #3b82f6, #8b5cf6);
    border-radius: 2px;
  }

  html[dir="rtl"] &::after {
    left: auto;
    right: 0;
    background: linear-gradient(90deg, #8b5cf6, #3b82f6);
  }

  @media (max-width: 576px) {
    font-size: 0.65rem;
    margin: 0 0 8px 0;
    padding-bottom: 6px;
  }
`;

export const SocialImage = styled(SinglePhoto)`
  width: 140px;
  display: block;
`;

export const NewsletterWrapper = styled.div`
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);

  @media (max-width: 576px) {
    display: none;
  }
`;

export const NewsletterInput = styled.div`
  display: flex;
  gap: 8px;

  input {
    flex: 1;
    padding: 10px 14px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
    font-size: 0.85rem;
    transition: all 0.3s ease;

    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }

    &:focus {
      outline: none;
      border-color: #3b82f6;
      background: rgba(59, 130, 246, 0.1);
    }
  }

  button {
    padding: 10px 16px;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    color: #fff;
    font-weight: 600;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
    }
  }
`;
