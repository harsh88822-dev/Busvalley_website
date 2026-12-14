import styled from "styled-components";

export const Panel = styled.section`
  box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
  padding: 20px;
  margin-bottom: 50px;
  background: #fff;
  border-radius: 8px;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
  direction: ${(p) => (p.$rtl ? "rtl" : "ltr")};
  text-align: start;

  @media (max-width: 768px) {
    padding: 16px;
    margin-bottom: 28px;
  }
`;

export const Title = styled.h2`
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
`;

export const Help = styled.p`
  margin: 0 0 16px;
  color: #64748b;
  font-size: 0.95rem;
  line-height: 1.5;
`;

export const CodeBox = styled.div`
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #0f172a;
  margin: 8px 0 16px;
`;

export const Actions = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
`;

export const PrimaryButton = styled.button`
  min-height: 44px;
  padding: 10px 18px;
  border: none;
  border-radius: 12px;
  background: ${(p) => p.$color || "#2563eb"};
  color: ${(p) => p.$text || "#fff"};
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const SecondaryButton = styled.button`
  min-height: 44px;
  padding: 10px 18px;
  border: 1px solid #d5dde8;
  border-radius: 12px;
  background: #fff;
  color: #0f172a;
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const Meta = styled.p`
  margin: 16px 0 0;
  color: #334155;
  line-height: 1.6;
`;

export const List = styled.ul`
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
`;

export const Row = styled.li`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #eef2f7;
  color: #334155;
  font-size: 0.92rem;
`;
