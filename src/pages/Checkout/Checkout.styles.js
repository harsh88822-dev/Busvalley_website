import styled, { keyframes } from "styled-components";
import Col from "../../bootstrap/Col";

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
`;

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const HeaderWrapper = styled.div`
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 3;
`;

export const SpinnerWrapper = styled.div`
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const CheckoutBody = styled.div`
  padding: 28px 0 60px 0;
  background: transparent;
  animation: ${fadeInUp} 0.4s ease-out;

  @media (max-width: 768px) {
    padding: 16px 0 40px 0;
  }
`;

export const PageBackground = styled.div`
  background: #f4f6f9;
  min-height: 100vh;
  padding-bottom: 60px;
`;

export const LeftSide = styled(Col)`
  @media (max-width: 768px) {
    padding-bottom: 0;
  }
`;

export const RightSide = styled(Col)`
  @media (max-width: 768px) {
    width: 100%;
    margin-top: 20px;
  }
`;

/* Main section card wrapper */
export const SectionCard = styled.div`
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.06);
  margin-bottom: 20px;
  overflow: hidden;
  border: 1px solid rgba(0,0,0,0.04);
  animation: ${fadeInUp} 0.4s ease-out;
`;

export const SectionCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 24px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;

  @media (max-width: 480px) {
    padding: 14px 16px;
    gap: 10px;
  }
`;

export const SectionNumber = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${props => props.active ? (props.themeColor || '#2563eb') : '#e5e7eb'};
  color: ${props => props.active ? '#fff' : '#9ca3af'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
  transition: all 0.3s ease;
`;

export const SectionTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #1a1f36;
  letter-spacing: -0.2px;

  @media (max-width: 480px) {
    font-size: 15px;
  }
`;

export const SectionBody = styled.div`
  padding: 24px;

  @media (max-width: 480px) {
    padding: 16px;
  }
`;

/* Legacy wrapper — kept for compat, now just a thin shell */
export const LeftSideWrapper = styled.div`
  /* Section cards handle layout now */
`;

export const LeftSideHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f2f5;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.06);
  margin-bottom: 20px;
  border: 1px solid rgba(0,0,0,0.04);

  img {
    height: 40px;
    width: auto;
    cursor: pointer;
    object-fit: contain;
  }

  div {
    font-size: 13px;
    color: #6b7280;
    font-weight: 500;
  }

  @media (max-width: 480px) {
    padding: 14px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
`;

/* Timer Banner Styles */
export const TimerBanner = styled.div`
  background: ${props => props.urgent ? '#fee2e2' : '#fffbeb'};
  border: 1px solid ${props => props.urgent ? '#fca5a5' : '#fde68a'};
  color: ${props => props.urgent ? '#991b1b' : '#92400e'};
  border-radius: 12px;
  padding: 14px 20px;
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-weight: 600;
  font-size: 15px;
  animation: ${props => props.urgent ? pulse : 'none'} 1.5s ease-in-out infinite;
  transition: background 0.5s, border 0.5s, color 0.5s;
`;

export const TimerCountdown = styled.span`
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 1px;
  font-variant-numeric: tabular-nums;
  color: ${props => props.urgent ? '#b91c1c' : '#b45309'};
`;

/* Trip info card */
export const TripInfoCard = styled.div`
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 4px;
`;

export const TripInfoRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

export const TripLeg = styled.div`
  background: ${props => props.type === 'return' ? '#f0fdf4' : '#eff6ff'};
  border: 1px solid ${props => props.type === 'return' ? '#bbf7d0' : '#bfdbfe'};
  border-radius: 12px;
  padding: 16px;
`;

export const TripLegTitle = styled.div`
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 700;
  color: ${props => props.type === 'return' ? '#15803d' : '#1d4ed8'};
  margin-bottom: 8px;
`;

export const TripRoute = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const TripMeta = styled.div`
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
`;

/* Payment CTA */
export const PaymentCTASection = styled.div`
  margin-top: 20px;
  border-radius: 16px;
  overflow: hidden;
  border: 2px solid ${props => props.valid ? (props.themeColor || '#2563eb') : '#e5e7eb'};
  box-shadow: ${props => props.valid ? `0 4px 24px ${props.themeColor || '#2563eb'}22` : 'none'};
  transition: all 0.3s ease;
`;

export const PaymentCTAHeader = styled.div`
  background: ${props => props.valid ? (props.themeColor || '#2563eb') : '#f3f4f6'};
  color: ${props => props.valid ? (props.textColor || '#fff') : '#9ca3af'};
  padding: 18px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: ${props => props.valid ? 'pointer' : 'not-allowed'};
  transition: background 0.2s;
  gap: 12px;
`;

export const PaymentCTATitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const StepProgress = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
  margin-top: 4px;
`;

export const StepDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.done ? '#22c55e' : 'rgba(255,255,255,0.35)'};
  transition: background 0.3s;
`;

export const PaymentBody = styled.div`
  padding: 24px;
  background: #fff;

  @media (max-width: 480px) {
    padding: 16px;
  }
`;

export const ValidationBanner = styled.div`
  background: ${props => props.valid ? '#f0fdf4' : '#fef2f2'};
  border: 1px solid ${props => props.valid ? '#bbf7d0' : '#fecaca'};
  color: ${props => props.valid ? '#166534' : '#991b1b'};
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 20px;
  font-size: 14px;
  font-weight: 500;
`;

/* Back Button */
export const BackBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  color: ${props => props.themeColor || '#2563eb'};
  border: 2px solid ${props => props.themeColor || '#2563eb'};
  border-radius: 50px;
  padding: 8px 20px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  margin: 16px 0 8px 0;

  &:hover {
    background: ${props => props.themeColor || '#2563eb'};
    color: #fff;
  }
`;
