import DatePicker from "react-date-picker";
import styled from "styled-components";

export const Page = styled.div`
  padding: 16px 0 40px;
  direction: ${(props) => (props.$rtl ? "rtl" : "ltr")};
`;

export const Card = styled.section`
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 16px;
  overflow: visible;
`;

export const Title = styled.h1`
  margin: 0 0 8px;
  font-size: 22px;
  color: #0f172a;
`;

export const Steps = styled.ol`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
`;

export const Step = styled.li`
  flex: 0 0 auto;
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 700;
  background: ${(props) => (props.$active ? props.$color || "#1e40af" : "#f1f5f9")};
  color: ${(props) => (props.$active ? "#fff" : "#475569")};
`;

export const FieldList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 10px;
`;

export const FieldRow = styled.li`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px 12px;
`;

export const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 700;
  background: ${(props) => (props.$ok ? "#ecfdf5" : "#fef2f2")};
  color: ${(props) => (props.$ok ? "#047857" : "#b91c1c")};
`;

export const Muted = styled.p`
  margin: 4px 0 0;
  color: #64748b;
  font-size: 13px;
`;

export const TripList = styled.div`
  display: grid;
  gap: 10px;
`;

export const TripCard = styled.button`
  text-align: start;
  width: 100%;
  border-radius: 12px;
  border: 2px solid ${(props) => (props.$selected ? props.$color || "#1e40af" : "#e5e7eb")};
  background: ${(props) => (props.$current ? "#f8fafc" : "#fff")};
  padding: 12px;
  cursor: pointer;
  min-height: 44px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

export const Label = styled.label`
  display: grid;
  gap: 6px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 700;
  color: #334155;
  overflow: visible;
`;

export const JourneyDate = styled(DatePicker)`
  display: block;
  width: 100%;

  .react-date-picker__wrapper {
    width: 100%;
    min-height: 44px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 0 12px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    font-size: 14px;
    font-weight: 600;
    color: #0f172a;
    direction: ltr;
    unicode-bidi: isolate;
  }

  .react-date-picker__inputGroup {
    flex-grow: 1;
    display: flex;
    justify-content: flex-start;
    direction: ltr;
    unicode-bidi: isolate;
  }

  .react-date-picker__inputGroup__input {
    outline: none;
    background: transparent;
    color: #0f172a;
    font-weight: 600;
  }

  .react-date-picker__calendar {
    z-index: 4000;
  }

  .react-date-picker--disabled {
    opacity: 0.65;
  }
`;

export const Control = styled.input`
  width: 100%;
  box-sizing: border-box;
  min-height: 44px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 8px 12px;
  font: inherit;
`;

export const Select = styled.select`
  width: 100%;
  box-sizing: border-box;
  min-height: 44px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 8px 12px;
  font: inherit;
  background: #fff;
`;

export const Area = styled.textarea`
  width: 100%;
  box-sizing: border-box;
  min-height: 120px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 10px 12px;
  font: inherit;
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
`;

export const Button = styled.button`
  min-height: 44px;
  border: 0;
  border-radius: 12px;
  padding: 10px 16px;
  font-weight: 700;
  cursor: pointer;
  background: ${(props) => (props.$ghost ? "#fff" : props.$color || "#1e40af")};
  color: ${(props) => (props.$ghost ? "#0f172a" : "#fff")};
  border: ${(props) => (props.$ghost ? "1px solid #cbd5e1" : "0")};

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;

  th,
  td {
    border-bottom: 1px solid #e5e7eb;
    padding: 8px 4px;
    text-align: start;
    vertical-align: top;
  }
`;

export const SeatNote = styled.p`
  margin: 0 0 12px;
  border: 1px solid #bfdbfe;
  border-radius: 12px;
  background: #eff6ff;
  padding: 10px 12px;
  color: #1e3a8a;
  font-size: 14px;
  line-height: 1.5;
`;

export const SeatWarning = styled.p`
  margin: 12px 0 0;
  border: 1px solid #fcd34d;
  border-radius: 12px;
  background: #fffbeb;
  padding: 10px 12px;
  color: #92400e;
  font-size: 14px;
  line-height: 1.5;
`;

export const SeatSummary = styled.p`
  margin: 12px 0 0;
  color: #334155;
  font-size: 14px;
  font-weight: 700;
`;

export const ErrorText = styled.p`
  color: #b91c1c;
  margin: 8px 0 0;
`;

export const Quote = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 12px;
  margin: 12px 0 0;
`;
