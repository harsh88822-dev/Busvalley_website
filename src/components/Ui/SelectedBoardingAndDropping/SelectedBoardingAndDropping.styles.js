import styled from "styled-components";

export const Container = styled.div`
  background: #f8fafc;
  border-radius: 12px;
  padding: 20px;
  margin: 20px 0;
  border: 1px solid #e2e8f0;
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
`;

export const BorddingAndDroppingPoint = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
`;

export const PointSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const CommonHeader = styled.h4`
  font-size: 12px;
  text-transform: uppercase;
  color: #64748b;
  font-weight: 700;
  margin: 0;
  letter-spacing: 0.5px;
  text-align: ${props => props.isRTL ? 'right' : 'left'};
`;

export const LocationItem = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  background: white;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);

  @media (max-width: 480px) {
    padding: 8px 12px;
  }
`;

export const IconWrapper = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${props => props.type === 'boarding' ? '#eff6ff' : '#ecfdf5'};
  color: ${props => props.type === 'boarding' ? '#3b82f6' : '#10b981'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
`;

export const LocationInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

export const LocationName = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Time = styled.div`
  font-size: 14px;
  font-weight: 800;
  color: #0f172a;
  background: #f1f5f9;
  padding: 4px 8px;
  border-radius: 6px;
  white-space: nowrap;
`;
