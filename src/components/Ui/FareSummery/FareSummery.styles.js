import styled from "styled-components";

export const Summary = styled.div`
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  padding: 20px;
  text-transform: capitalize;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  border-radius: 12px;
  background: #fff;
`;

export const FareSummaryWrapper = styled.div`
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 16px;
  padding-top: 10px;
  font-size: 0.9375rem;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  color: #4b5563;
`;

export const PriceItem = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  font-size: 0.9375rem;
  color: #4b5563;
`;

export const FareSummaryHeader = styled.h4`
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0 0 12px 0;
  padding: 0px;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  color: #1a1a2e;
  letter-spacing: -0.3px;
`;
export const Amount = styled.div`
  border-bottom: 2px solid #eaeaea;
  padding-bottom: 20px;
  padding-top: 10px;
  font-size: 14px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;
export const BaseFare = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;
export const DepartureAmmount = styled.div`
  border-bottom: 2px solid #eaeaea;
  padding-bottom: 10px;
  margin-bottom: 10px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;
export const Tax = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;
export const SubTotalAmount = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;
export const Discount = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-bottom: 2px solid #eaeaea;
  padding-bottom: 10px;
  margin-bottom: 10px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;
export const TotalAmount = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  text-align: ${props => props.isRTL ? 'right' : 'left'};
  font-size: 1.125rem;
  font-weight: 700;
  color: #1a1a2e;
`;
