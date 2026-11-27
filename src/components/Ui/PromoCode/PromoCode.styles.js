import styled from "styled-components";
import Button from "../../../bootstrap/Button";

export const Container = styled.div``;
export const Apply = styled.div`
  text-align: left;
  box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
  padding: 10px;
  margin-top: 20px;
`;

export const ApplyHeader = styled.h4`
  font-size: 16px;
  text-transform: capitalize;
`;
export const ApplySubHeader = styled.p`
  margin: 0px;
  padding: 0px;
  font-size: 14px;
`;
export const ApplyWrapper = styled.div`
  margin-top: 20px;
  display: flex;
  align-items: stretch;
  gap: 0;
  border-radius: 12px;
  overflow: hidden;
  border: 1.5px solid #e5e7eb;
  background: #fafafa;

  .input-group {
    flex: 1;
    min-width: 0;
    margin: 0 !important;
    border: none !important;
    border-radius: 0 !important;
    border-right: none !important;
  }
  .input-group .form-control {
    border-radius: 0;
    border: none;
  }
`;

export const ApplyButton = styled(Button)`
  flex-shrink: 0;
  min-width: 80px;
  border-radius: 0;
  border: none;
  text-transform: capitalize;
  ${(props) => `
  background: ${props.btnbgcolor};
  color: ${props.btntextcolor};
  transition: 0.4s;
  &&:hover {
    background: ${props.btnbghvcolor};
  }
`}
`;

export const CouponNotice = styled.p`
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  text-align: start;

  ${(props) =>
    props.$variant === "success"
      ? `
    color: #166534;
    background: #dcfce7;
    border: 1px solid #86efac;
  `
      : `
    color: #991b1b;
    background: #fee2e2;
    border: 1px solid #fca5a5;
  `}
`;
