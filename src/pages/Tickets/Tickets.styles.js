import { Accordion } from "react-accessible-accordion";
import styled from "styled-components";
import backgroundImg from "../../assets/images/bus.jpg";

export const Accordions = styled(Accordion)`
  border: none;
  .accordion__panel {
    padding: 0;
  }
  .accordion__button {
    background: white;
    border-radius: 12px;
    padding: 0px;
  }

  .accordion__button:before {
    display: none;
  }
  .accordion__item {
    border-top: none;
  }

  .accordion__item[aria-expanded="true"] .accordion__panel {
    display: block !important;
    visibility: visible !important;
    height: auto !important;
  }
`;

export const HeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 2;
`;
export const BackgroundImg = styled.div`
  background: #f4f6f9;
  padding: 30px 0 10px 0;
  width: 100%;
  
  @media (max-width: 992px) {
    padding: 20px 0 10px 0;
  }
`;

export const PageBody = styled.div`
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
  align-items: flex-start;
  justify-content: flex-start;
  margin-top: 10px;
  margin-bottom: 60px;

  & > *:last-child {
    min-width: 0;
    width: 100%;
  }

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    gap: 24px;
    margin-top: 0px;
  }
`;

export const TicketList = styled.div``;

export const TabsWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
  border-bottom: 1px solid #f0f2f5;
  padding-bottom: 12px;
`;

export const TabButton = styled.button`
  background: ${props => props.active ? ((props.btnAndBorderColor && props.btnAndBorderColor !== '#fff' && props.btnAndBorderColor !== '#ffffff') ? `${props.btnAndBorderColor}1A` : '#f3f4f6') : 'transparent'};
  color: ${props => props.active ? ((props.btnAndBorderColor && props.btnAndBorderColor !== '#fff' && props.btnAndBorderColor !== '#ffffff') ? props.btnAndBorderColor : '#111827') : '#6b7280'};
  border: 1px solid ${props => props.active ? ((props.btnAndBorderColor && props.btnAndBorderColor !== '#fff' && props.btnAndBorderColor !== '#ffffff') ? props.btnAndBorderColor : '#d1d5db') : 'transparent'};
  padding: 8px 16px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.active ? 'auto' : '#f9fafb'};
    color: ${props => props.active ? 'auto' : '#374151'};
  }
`;

export const SingleTicket = styled.div``;

export const PaginationWrapper = styled.div`
  margin-bottom: 20px;
  .paginationBttn {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 20px 0 0;
  }
  .active a {
    background: ${(props) => props?.btnAndBorderColor};
    transition: 0.4s;
    color: ${(props) => props?.btnColor || "white"};
  }

  .paginationDisabled a {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .paginationBttn a {
    display: inline-block;
    padding: 6px 12px;
    border: 1px solid ${(props) => props?.btnAndBorderColor};
    border-radius: 12px;
    transition: 0.4s;
    cursor: pointer;
    @media (max-width: 576px) {
      padding: 4px 9px;
      font-size: 13px;
    }
  }
`;

export const SpinnerWrapper = styled.div`
  width: 100%;
  min-height: calc(100vh - 360px);
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const LogoutOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;
export const LogoutModalBox = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  min-width: 300px;
  max-width: 360px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
`;
export const LogoutMessage = styled.p`
  margin: 0 0 24px 0;
  font-size: 16px;
  color: #374151;
  line-height: 1.5;
  text-align: center;
`;
export const LogoutModalButtons = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
`;
export const LogoutModalBtn = styled.button`
  padding: 10px 24px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: opacity 0.2s;
  &:hover {
    opacity: 0.9;
  }
`;
export const LogoutCancelBtn = styled(LogoutModalBtn)`
  background: #e5e7eb;
  color: #374151;
`;
export const LogoutConfirmBtn = styled(LogoutModalBtn)`
  background: ${(props) => props.bgColor || "#dc2626"};
  color: #fff;
`;
