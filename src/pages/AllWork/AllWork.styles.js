import styled from "styled-components";
import { Link } from "react-router-dom";

export const Container = styled.div``;
export const BodyWrapper = styled.div`
  padding-bottom: 50px;
`;
export const HeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 1;
`;
export const CardWrapper = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 24px;
  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 20px;
  }
  @media (max-width: 576px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
`;

export const PartnerCard = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-decoration: none;
  color: inherit;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    border-color: #cbd5e1;
    transform: translateY(-2px);
  }
`;

export const PartnerLogo = styled.img`
  width: 96px;
  height: 96px;
  border-radius: 50%;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  padding: 0;
  object-fit: cover;
  object-position: center;
  display: block;
  margin-bottom: 12px;
`;
export const PartnerName = styled.span`
  font-size: 0.95rem;
  font-weight: 600;
  color: #1e293b;
  text-align: center;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

export const SpinnerWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 360px);
  width: 100%;
`;
