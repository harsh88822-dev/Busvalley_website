import styled from "styled-components";
import NavItem from "../../../bootstrap/NavItem";
import Ul from "../../../bootstrap/Ul";

export const Point = styled.div`
  margin: 16px 0 20px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};
`;

export const PointsCard = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px 18px;
  direction: ${(props) => (props.isRTL ? "rtl" : "ltr")};

  @media (max-width: 768px) {
    padding: 14px;
  }
`;

export const PointsRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  width: 100%;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 14px;
  }
`;

export const PointField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`;

export const LabelRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const PointIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
  font-size: 13px;
  background: ${(props) => (props.$type === "boarding" ? "#eff6ff" : "#ecfdf5")};
  color: ${(props) => (props.$type === "boarding" ? "#3b82f6" : "#10b981")};
`;

export const CommonHeader = styled.h4`
  font-size: 12px;
  text-transform: uppercase;
  color: #64748b;
  font-weight: 700;
  margin: 0;
  letter-spacing: 0.4px;
  text-align: ${(props) => (props.isRTL ? "right" : "left")};

  span {
    color: #ef4444;
    margin-left: 2px;
  }
`;

export const SelectShell = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  border: 1px solid ${(props) => (props.$filled ? "#cbd5e1" : "#e2e8f0")};
  border-radius: 10px;
  padding: 4px 6px 4px 10px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  transition: border-color 0.2s, box-shadow 0.2s;

  &:focus-within {
    border-color: #4a90e2;
    box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.12);
  }
`;

export const TimeBadge = styled.span`
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
  background: #f1f5f9;
  padding: 4px 8px;
  border-radius: 6px;
  white-space: nowrap;
`;

export const Select = styled.select`
  flex: 1;
  min-width: 0;
  padding: 8px 4px;
  border: none;
  background: transparent;
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  cursor: pointer;
  outline: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2364748b' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: ${(props) => (props.isRTL ? "left 4px center" : "right 4px center")};
  padding-${(props) => (props.isRTL ? "left" : "right")}: 22px;

  &:invalid,
  option[value=""] {
    color: #94a3b8;
    font-weight: 500;
  }
`;

export const BoardingAndDroppingPointUl = styled(Ul)`
  margin: 0px;
  padding: 0px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  list-style: none;
`;

export const CommonNavItem = styled(NavItem)`
  padding: 10px 0px;
  display: flex;
  align-items: flex-start;
`;

export const PointLabel = styled.label`
  display: flex;
  cursor: pointer;
`;

export const Time = styled.div`
  padding: ${(props) =>
    props.isRTL ? "0px 10px 0px 20px" : "0px 20px 0px 10px"};
  font-weight: 500;
`;

export const LocationName = styled.div`
  font-size: 14px;
`;

export const LocationRoadName = styled.div`
  font-size: 12px;
`;

export const Input = styled.input`
  display: none;
`;
