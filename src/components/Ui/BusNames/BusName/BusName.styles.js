import styled, { keyframes } from "styled-components";
import Button from "../../../../bootstrap/Button";
import Col from "../../../../bootstrap/Col";
import NavItem from "../../../../bootstrap/NavItem";
import Row from "../../../../bootstrap/Row";
import Ul from "../../../../bootstrap/Ul";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const CardWrapper = styled.div`
  margin-bottom: 20px;
  max-width: 100%;
  animation: ${fadeIn} 0.4s ease-out;
  
  @media (max-width: 992px) {
    margin-bottom: 12px;
  }
`;

export const SingleCard = styled.div`
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 992px) {
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    
    &:hover {
      transform: none;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    }
  }
`;

export const CardMainContent = styled.div`
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;

  @media (max-width: 1200px) {
    gap: 16px;
    padding: 16px;
  }

  @media (max-width: 992px) {
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-areas:
      "brand brand"
      "timeline timeline"
      "stats cta";
    align-items: center;
    gap: 12px;
    padding: 14px;
  }
`;

export const BrandSection = styled.div`
  flex: 0 0 180px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-right: 1px solid #f0f0f0;
  padding-right: 20px;

  @media (max-width: 1200px) {
    flex: 0 0 160px;
    padding-right: 16px;
  }

  @media (max-width: 992px) {
    grid-area: brand;
    flex: unset;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    border-right: none;
    border-bottom: 1px solid #f0f0f0;
    padding: 0 0 12px 0;
    gap: 8px;
  }
`;

export const CompanyBrand = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  
  img {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    object-fit: cover;
    background: #f5f5f5;
    flex-shrink: 0;
  }

  h5 {
    font-size: 15px;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0;
    line-height: 1.3;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: 992px) {
    img {
      width: 36px;
      height: 36px;
    }

    h5 {
      font-size: 14px;
    }
  }
`;

export const MobileCompanyLogo = styled.img`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f5f5;
`;

export const MobileCompanyName = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const TimelineSection = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 16px;

  @media (max-width: 992px) {
    grid-area: timeline;
    padding: 0;
    gap: 8px;
  }
`;

export const TimeBlock = styled.div`
  text-align: ${(props) => (props.align || "left")};
  min-width: 0;
  flex: 0 1 30%;
  
  .time {
    font-size: 22px;
    font-weight: 800;
    color: #1a1a1a;
    display: flex;
    align-items: center;
    justify-content: ${(props) => (props.align === "right" ? "flex-end" : "flex-start")};
    gap: 8px;
    margin-bottom: 4px;

    .time-icon {
      font-size: 16px;
      &.sun { color: #f59e0b; }
      &.moon { color: #6366f1; }
    }
  }

  .city {
    font-size: 14px;
    font-weight: 500;
    color: #666;
    text-transform: ${(props) => (props.$isRTL ? "none" : "capitalize")};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: 992px) {
    .time {
      font-size: 16px;
      gap: 4px;

      .time-icon {
        font-size: 12px;
      }
    }

    .city {
      font-size: 12px;
    }
  }
`;

export const RouteVisual = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 100px;
  max-width: 200px;

  .line {
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, #4a90e2, #64b5f6);
    border-radius: 2px;
    position: relative;

    &::before, &::after {
      content: '';
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #4a90e2;
      border: 2px solid #fff;
      box-shadow: 0 0 0 1px #4a90e2;
    }

    &::before { left: -5px; }
    &::after { right: -5px; }
  }

  .duration {
    font-size: 12px;
    font-weight: 600;
    color: #888;
    white-space: nowrap;
  }

  @media (max-width: 992px) {
    min-width: 72px;
    max-width: 110px;
    gap: 4px;

    .duration {
      font-size: 10px;
    }
  }
`;

export const StatsSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 0 0 100px;
  border-left: 1px solid #f0f0f0;
  padding-left: 16px;

  @media (max-width: 992px) {
    grid-area: stats;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    border-left: none;
    padding-left: 0;
    flex: unset;
    gap: 8px 12px;
  }
`;

export const RatingBadge = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: #fef3c7;
  color: #92400e;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
`;

export const MobileRatingBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: #fef3c7;
  color: #92400e;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
`;

export const SeatsLeft = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: ${(props) => (props.low ? "#dc2626" : "#059669")};
  text-align: center;
`;

export const MobileSeatsLeft = styled.span`
  font-size: 11px;
  font-weight: 600;
  color: ${(props) => (props.low ? "#dc2626" : "#059669")};
`;

export const PriceCTASection = styled.div`
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  border-left: 1px solid #f0f0f0;
  padding-left: 20px;
  min-width: 140px;

  @media (max-width: 992px) {
    grid-area: cta;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    gap: 8px;
    border-left: none;
    padding-left: 0;
    min-width: 108px;

    .price {
      font-size: 20px;
    }
  }

  .price {
    font-size: 24px;
    font-weight: 800;
    color: #1a1a1a;
    
    span {
      font-size: 14px;
      font-weight: 500;
      color: #888;
      margin-right: 2px;
    }
  }
`;

export const RoundTripSaving = styled.div`
  max-width: 140px;
  color: #15803d;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.35;
  text-align: center;

  @media (max-width: 992px) {
    max-width: 160px;
    text-align: right;
  }
`;

export const CardFooter = styled.div`
  background: #fafafa;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #f0f0f0;

  @media (max-width: 992px) {
    padding: 10px 14px;
    gap: 0;
  }
`;

export const UtilityLinks = styled.div`
  display: flex;
  gap: 24px;

  @media (max-width: 992px) {
    flex: 1;
    justify-content: space-around;
    gap: 0;
  }
`;

export const UtilityLink = styled.button`
  background: none;
  border: none;
  font-size: 13px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: color 0.2s;
  padding: 4px 0;

  &:hover {
    color: #4a90e2;
  }
  
  &.active {
    color: #4a90e2;
  }
  
  @media (max-width: 992px) {
    flex-direction: column;
    font-size: 10px;
    gap: 3px;
    padding: 4px 8px;
    
    svg {
      width: 16px;
      height: 16px;
    }
  }
`;

export const BookingBtn = styled(Button)`
  background: ${(props) => props.btnbgcolor || "#4a90e2"};
  color: ${(props) => props.btntextcolor || "#ffffff"};
  padding: 12px 24px;
  border-radius: 12px;
  border: none;
  font-size: 14px;
  font-weight: 700;
  min-width: 130px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(74, 144, 226, 0.25);
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(74, 144, 226, 0.35);
    background: ${(props) => props.btnbghvcolor || "#3a7bc8"};
  }

  @media (max-width: 992px) {
    padding: 10px 14px;
    font-size: 12px;
    border-radius: 12px;
    min-width: 100px;
    white-space: nowrap;
  }
`;

export const MobileBookingBtn = styled(Button)`
  background: ${(props) => props.btnbgcolor || "#4a90e2"};
  color: ${(props) => props.btntextcolor || "#ffffff"};
  padding: 10px 18px;
  border-radius: 12px;
  border: none;
  font-size: 13px;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(74, 144, 226, 0.25);
  flex-shrink: 0;
  white-space: nowrap;
  min-width: 108px;
  text-align: center;

  @media (max-width: 480px) {
    width: 100%;
    min-width: 0;
    padding: 12px 16px;
    font-size: 14px;
  }

  @media (max-width: 380px) {
    width: 100%;
  }
`;

export const BusTypeBadge = styled.div`
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #666;
  background: #f0f0f0;
  padding: 4px 10px;
  border-radius: 4px;
  letter-spacing: 0.3px;
`;

export const TripCategoryBadge = styled.div`
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  background: ${(props) => props.bgColor || "#4a90e2"};
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  letter-spacing: 0.3px;
`;

export const SafetyMessage = styled.div`
  font-size: 12px;
  color: #888;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
  
  @media (max-width: 992px) {
    display: none;
  }
`;
