import { Link } from "react-router-dom";
import styled from "styled-components";
import Truncate from "./../../../bootstrap/Truncate";

export const ImageWrapper = styled.div`
  overflow: hidden;
  border-radius: 12px 12px 0 0;
  flex-shrink: 0;
  aspect-ratio: ${(p) => (p.$imageContain ? "1 / 1" : "400 / 160")};
  min-height: ${(p) => (p.$imageContain ? "120px" : "140px")};
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => (p.$imageContain ? "#f8fafc" : "transparent")};
`;

export const CardWrapper = styled.div`
  width: 100%;
  padding-bottom: 0;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border-radius: 12px;
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  border: 1px solid #e2e8f0;
  
  @media (max-width: 768px) {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    border-radius: 10px;
  }
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
    border-color: #d1d5db;
  }
  
  &:hover img {
    transform: scale(1.03);
  }
`;
export const SingleImg = styled.img`
  width: 100%;
  height: 100%;
  min-height: ${(p) => (p.$imageContain ? "120px" : "140px")};
  object-fit: ${(p) => (p.$imageContain ? "contain" : "cover")};
  object-position: center;
  border-radius: 0;
  flex-shrink: 0;
  transition: transform 0.4s ease;
  display: block;
  padding: ${(p) => (p.$imageContain ? "12px" : "0")};
  box-sizing: border-box;
`;
export const TextWrapper = styled.div`
  padding: 16px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  min-height: 140px;
  background: #ffffff;
  overflow: visible;
  position: relative;
  
  @media (max-width: 768px) {
    padding: 14px;
    min-height: 130px;
  }
  
  @media (max-width: 576px) {
    padding: 14px;
    min-height: 130px;
  }
  
  > div:not(:first-child):not(:last-child) {
    color: #64748b;
    font-size: 0.85rem;
    line-height: 1.6;
    margin-bottom: 12px;
    flex-grow: 1;
    
    @media (max-width: 576px) {
      font-size: 0.85rem;
      margin-bottom: 10px;
    }
  }
`;
export const RelatedCalendar = styled.div`
  display: flex;
  align-items: center;
  padding: 0 0 14px 0;
  gap: 8px;
`;

export const RelatedCalenderImg = styled.img`
  width: 16px;
  height: 16px;
  opacity: 0.6;
`;

export const RelatedDate = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: #64748b;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const Title = styled.div`
  transition: 0.3s;
  display: block;
  width: 100%;
  margin-bottom: 8px;
  
  h4 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.4;
    color: #1e293b;
    transition: color 0.3s ease;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    
    @media (max-width: 576px) {
      font-size: 0.95rem;
    }
  }
  
  ${CardWrapper}:hover & h4 {
    color: #3b82f6;
  }
`;

export const Description = styled.div`
  color: #64748b;
  font-size: 0.85rem;
  line-height: 1.5;
  margin-bottom: 12px;
  flex-grow: 1;
`;

export const ReadMoreBtn = styled(Link)`
  ${(props) => ` 
    border: none;
    padding: 8px 16px;
    background: ${props.btnbgcolor || '#3b82f6'};
    color: ${props.btntextcolor || '#ffffff'};
    transition: all 0.3s ease;
    border-radius: 12px;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: capitalize;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    text-align: center;
    margin-top: auto;
    width: fit-content;
    
    &::after {
      content: '→';
      transition: transform 0.2s ease;
    }
    
    &&:hover {
      background: ${props.btnbghvcolor || '#2563eb'};
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      
      &::after {
        transform: translateX(3px);
      }
    }
  `}
`;
