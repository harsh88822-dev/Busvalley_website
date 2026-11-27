import styled from "styled-components";
import NavItem from "../../bootstrap/NavItem";
import Ul from "../../bootstrap/Ul";
import { Color } from "../../color";
import Hero from "../../components/Ui/Hero";

export const PageLoaderContainer = styled.div`
  height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const HeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 2;
`;
export const HeroWrapper = styled.div`
  position: relative;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: 992px) {
    margin-bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
  }
`;

export const HeroComponent = styled(Hero)`
  margin: 0px;
  height: 180px;
  
  @media (max-width: 992px) {
    height: 80px;
    min-height: 80px;
  }
`;

export const SearchFormWrapper = styled.div`
  z-index: 1;
  max-width: 1000px;
  width: 100%;
  top: 50%;
  left: 50%;
  position: absolute;
  transform: translate(-50%, -50%);
  box-sizing: border-box;

  @media (max-width: 1200px) {
    width: 95%;
  }

  @media (max-width: 992px) {
    position: relative;
    top: auto;
    left: auto;
    right: auto;
    inset: auto;
    transform: none;
    width: 100%;
    max-width: 560px;
    margin: -10px auto 0;
    padding: 0 16px;
  }

  @media (max-width: 480px) {
    max-width: 100%;
    padding: 0 14px;
  }
`;
export const BookingBody = styled.div`
  padding: 20px 0;
  display: grid;
  grid-template-columns: 100%;
  grid-gap: 20px;
  align-items: flex-start;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  overflow: hidden;

  @media (max-width: 992px) {
    display: grid;
    grid-template-columns: 100%;
    grid-gap: 10px;
    align-items: flex-start;
    overflow: hidden;
    padding: 10px 0;
  }

  @media (max-width: 480px) {
    padding: 8px 0;
    grid-gap: 8px;
  }
`;

export const RightSide = styled.div`
  position: relative;
  height: 100%;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  overflow: hidden;

  @media (max-width: 992px) {
    margin-top: 0px;
  }
`;
export const SpinnerWrapper = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
`;
export const CardHeaderListUl = styled(Ul)`
  font-size: 14px;
  margin: 0;
  padding: 10px;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 12px;
  margin-bottom: 25px;
  white-space: nowrap;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
  gap: 10px;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 992px) {
    font-size: 12px;
    margin-bottom: 12px;
    padding: 8px;
    gap: 6px;
    border-radius: 10px;
  }

  @media (max-width: 768px) {
    font-size: 11px;
    margin-bottom: 8px;
    padding: 6px;
    gap: 4px;
  }
`;

export const CompanyHeader = styled.div`
  font-weight: bold;
  white-space: nowrap;
  text-align: left;
  color: #333;
  font-size: 13px;
  text-transform: capitalize;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  padding: 8px 12px;
  background-color: transparent;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

  @media (max-width: 1024px) {
    font-size: 12px;
    padding: 6px 10px;
  }

  @media (max-width: 768px) {
    font-size: 11px;
    padding: 5px 8px;
  }
`;

export const BusesFoundHeader = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px 24px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, ${(p) => p.$themeColor ? `${p.$themeColor}12` : "rgba(74, 144, 226, 0.08)"} 0%, ${(p) => p.$themeColor ? `${p.$themeColor}08` : "rgba(74, 144, 226, 0.04)"} 100%);
  border: 1px solid ${(p) => p.$themeColor ? `${p.$themeColor}30` : "rgba(74, 144, 226, 0.2)"};
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  text-align: center;
  direction: ${(p) => (p.$isRTL ? "rtl" : "ltr")};

  .buses-found-icon {
    font-size: 1.25rem;
    color: ${(p) => p.$themeColor || "#4a90e2"};
    flex-shrink: 0;
  }
  .buses-found-count {
    font-size: 1.25rem;
    font-weight: 700;
    color: ${(p) => p.$themeColor || "#4a90e2"};
    line-height: 1.2;
    letter-spacing: -0.02em;
  }
  .buses-found-label {
    font-size: 0.95rem;
    font-weight: 600;
    color: #374151;
  }

  @media (max-width: 576px) {
    padding: 10px 18px;
    gap: 8px;
    margin-bottom: 12px;
    .buses-found-count {
      font-size: 1.1rem;
    }
    .buses-found-label {
      font-size: 0.875rem;
    }
  }
`;
export const CardHeaderList = styled(NavItem)`
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: 0.5px;
  font-weight: 700;
  color: #4b5563;
  text-align: center;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 10px 15px;
  background: transparent;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  flex: 0 0 auto;
  min-width: 100px;
  
  &:hover {
    color: #4a90e2;
    background: rgba(74, 144, 226, 0.05);
  }

  &.active {
    color: #ffffff;
    background: #4a90e2;
    box-shadow: 0 4px 12px rgba(74, 144, 226, 0.2);
  }

  &:first-child {
    margin-left: 0;
  }

  &:last-child {
    background: rgba(16, 185, 129, 0.1);
    color: #059669;
    border-color: rgba(16, 185, 129, 0.2);
    min-width: 140px;
  }

  &:first-child {
    text-align: center;
    flex: 1.2;
    margin-left: 0;
  }

  &:last-child {
    margin-right: 0;
    background: linear-gradient(145deg, #17a2b8, #138496);
    color: #ffeb3b;
    box-shadow: 0 4px 8px rgba(23, 162, 184, 0.3),
      0 2px 4px rgba(23, 162, 184, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.2);
  }

  &:last-child:hover {
    box-shadow: 0 6px 12px rgba(23, 162, 184, 0.4),
      0 3px 6px rgba(23, 162, 184, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  }

  &:last-child:active {
    box-shadow: 0 2px 4px rgba(23, 162, 184, 0.4),
      inset 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 1024px) {
    font-size: 12px;
    padding: 6px 4px;
    border-radius: 6px;
    margin: 0 1px;
  }

  @media (max-width: 768px) {
    font-size: 11px;
    padding: 5px 3px;
    border-radius: 4px;
    margin: 0 1px;
  }
`;
export const NotFound = styled.p`
  text-align: center;
  font-size: 18px;
  margin: 20px;
  font-weight: 600;
`;
export const ErrorMsg = styled.p`
  text-align: center;
`;
export const TripHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: flex-start;
  box-shadow: rgb(99 99 99 / 20%) 0px 2px 8px 0px;
  margin-top: 20px;
  border: 1px solid #d9d9d9;
  padding: 20px;
  border-radius: 12px;
  background-color: #fff;
  overflow: hidden;

  @media (max-width: 992px) {
    margin-top: 12px;
    padding: 12px;
    border-radius: 10px;
    flex-direction: column;
    gap: 10px;
  }
`;
export const TripHeaderLeft = styled.div`
  flex: 1;
  padding-right: 20px;

  @media (max-width: 992px) {
    padding-right: 0;
    width: 100%;
  }
`;
export const Depature = styled.div`
  font-size: 14px;
  text-transform: capitalize;
  color: #6b7280;
  font-weight: 500;
  margin-bottom: 5px;
  
  @media (max-width: 992px) {
    font-size: 12px;
    margin-bottom: 3px;
  }
`;

export const TripHeaderRight = styled.div`
  flex: 1;
  padding-left: 20px;
  border-left: 1px solid #d9d9d9;

  @media (max-width: 992px) {
    padding-left: 0;
    border-left: none;
    border-top: 1px solid #eee;
    padding-top: 10px;
    width: 100%;
  }
`;
export const ReturnBtnWraper = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
`;
export const Return = styled.div`
  text-transform: capitalize;
  font-size: 12px;
  margin-bottom: 10px;
`;
export const LocationAndDate = styled.div``;

export const DateOptionsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
`;
export const DateOptionLabel = styled.span`
  font-size: 12px;
  color: #6b7280;
  margin-right: 6px;
  white-space: nowrap;
`;
export const DatePill = styled.button`
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  &:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
  }
  &.active {
    background: ${(p) => p.$themeColor || "#4a90e2"};
    border-color: ${(p) => p.$themeColor || "#4a90e2"};
    color: #fff;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  @media (max-width: 576px) {
    font-size: 11px;
    padding: 5px 10px;
  }
`;

export const Location = styled.h4`
  margin: 0;
  font-size: 20px;

  @media (max-width: 992px) {
    font-size: 15px;
  }
`;
export const Date = styled.p`
  margin: 0;
  font-size: 15px;

  @media (max-width: 992px) {
    font-size: 12px;
  }
`;

export const TestBtn = styled.button`
  border-radius: 12px;
  border: none;
  background: ${Color};
  padding: 10px 20px;
  color: white;
`;
export const TransitionOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;
export const TransitionCard = styled.div`
  width: min(520px, 95vw);
  min-height: 260px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 14px 50px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
`;
export const TransitionMessage = styled.h4`
  margin-top: 14px;
  margin-bottom: 0;
  color: #374151;
  font-size: 1rem;
  font-weight: 600;
`;
export const InnerContainer = styled.div`
  min-height: calc(100vh - 577px);
  padding-top: 80px;
  overflow: hidden;

  @media (max-width: 992px) {
    padding-top: 15px;
  }
  
  @media (max-width: 480px) {
    padding-top: 12px;
  }
`;
