import styled from "styled-components";
import DatePicker from "react-date-picker";

export const Page = styled.div`
  max-width: 920px;
  margin: 0 auto;
  padding: 24px 16px 48px;
`;

export const Title = styled.h1`
  font-size: 1.5rem;
  margin: 0 0 8px;
`;

export const Muted = styled.p`
  color: #6b7280;
  margin: 0 0 20px;
  font-size: 0.95rem;
`;

export const Steps = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
`;

export const Step = styled.button`
  border: 1px solid ${(p) => (p.$active ? p.$color || "#1e40af" : "#e5e7eb")};
  background: ${(p) => (p.$active ? p.$color || "#1e40af" : "#fff")};
  color: ${(p) => (p.$active ? "#fff" : "#374151")};
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: ${(p) => (p.$clickable ? "pointer" : "default")};
`;

export const Card = styled.div`
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;
  margin-bottom: 12px;
`;

export const Label = styled.label`
  display: block;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
`;

export const JourneyDate = styled(DatePicker)`
  .react-date-picker__wrapper {
    border: 1px solid #d1d5db;
    border-radius: 8px;
    padding: 6px 10px;
    min-width: 180px;
  }
`;

export const Button = styled.button`
  border: none;
  background: ${(p) => p.$bg || "#1e40af"};
  color: ${(p) => p.$color || "#fff"};
  border-radius: 8px;
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
  opacity: ${(p) => (p.disabled ? 0.6 : 1)};
`;

export const TripList = styled.div`
  display: grid;
  gap: 10px;
`;

export const TripCard = styled.button`
  text-align: start;
  border: 1px solid ${(p) => (p.$active ? p.$color || "#1e40af" : "#e5e7eb")};
  background: ${(p) => (p.$active ? "#eff6ff" : "#fff")};
  border-radius: 10px;
  padding: 12px;
  cursor: pointer;
`;

export const Quote = styled.div`
  background: #f8fafc;
  border-radius: 8px;
  padding: 12px;
  font-size: 14px;
  line-height: 1.6;
`;

export const ErrorText = styled.div`
  color: #b91c1c;
  margin: 8px 0;
  font-size: 14px;
`;

export const SeatNote = styled.div`
  font-size: 13px;
  color: #4b5563;
  margin-bottom: 10px;
`;
