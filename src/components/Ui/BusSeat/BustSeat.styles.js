import styled from "styled-components";
import Button from "../../../bootstrap/Button";
import NavItem from "../../../bootstrap/NavItem";

export const BusSeatWrapper = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
  padding: 20px;
  background: white;
  border-radius: 12px;

  @media (max-width: 768px) {
    padding: 12px;
  }
`;

export const SeatNo = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 14px;
  font-weight: 600;
  color: #475569;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};

  @media (max-width: 768px) {
    padding: 12px 0;
    font-size: 13px;
  }
`;
export const FareDetails = styled.div`
  background: #f8fafc;
  border-radius: 12px;
  padding: 20px;
  margin-top: 20px;
  border: 1px solid #e2e8f0;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};

  @media (max-width: 768px) {
    padding: 16px;
    margin-top: 16px;
  }
`;

export const FareHeader = styled.div`
  font-size: 14px;
  text-transform: uppercase;
  color: #64748b;
  font-weight: 700;
  margin-bottom: 16px;
  letter-spacing: 0.5px;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;

export const PriceItem = styled(NavItem)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dashed #e2e8f0;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  
  &:last-child {
    border-bottom: none;
    margin-top: 10px;
    padding-top: 15px;
    border-top: 2px solid #e2e8f0;
  }
`;

export const Amount = styled.div`
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;

export const TaxText = styled.div`
  font-size: 12px;
  color: #64748b;
  margin-top: 12px;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;

export const BookingBtn = styled(Button)`
  margin-top: 24px;
  border-radius: 12px;
  font-weight: 700;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  ${(props) => ` 
    background: ${props.disabled ? "#e2e8f0" : props.btnbgcolor || "#3b82f6"};
    color: ${props.disabled ? "#94a3b8" : props.btntextcolor || "#ffffff"};
    width: 100%;
    transition: all 0.3s;
    cursor: ${props.disabled ? "not-allowed" : "pointer"};
    
    &:hover:not(:disabled) {
      background: ${props.btnbghvcolor || "#2563eb"};
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    }
  `}

  @media (max-width: 768px) {
    padding: 14px;
    font-size: 15px;
    margin-top: 20px;
  }
`;
