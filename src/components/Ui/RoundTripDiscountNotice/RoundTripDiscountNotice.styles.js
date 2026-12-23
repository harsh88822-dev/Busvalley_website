import styled from "styled-components";

export const Banner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  max-width: ${(p) => (p.$wide ? "100%" : "1160px")};
  margin: ${(p) => (p.$wide ? "0 0 14px" : "0 auto 12px")};
  padding: 12px 14px;
  border-radius: 14px;
  background: #fff1f2;
  border: 1px solid #fecdd3;
  color: #334155;
  text-align: ${(p) => (p.$rtl ? "right" : "left")};
  box-sizing: border-box;
  direction: ${(p) => (p.$rtl ? "rtl" : "ltr")};

  @media (max-width: 480px) {
    padding: 10px 12px;
    gap: 8px;
    border-radius: 12px;
  }
`;

export const IconWrap = styled.span`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  color: #dc2626;

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const Copy = styled.div`
  min-width: 0;
  flex: 1;
`;

export const Title = styled.div`
  font-size: 15px;
  font-weight: 800;
  line-height: 1.3;
  color: #dc2626;
  margin-bottom: 2px;

  @media (max-width: 480px) {
    font-size: 14px;
  }
`;

export const Body = styled.p`
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
  color: #475569;

  @media (max-width: 480px) {
    font-size: 12.5px;
  }
`;

export const Highlight = styled.strong`
  color: #dc2626;
  font-weight: 800;
`;
