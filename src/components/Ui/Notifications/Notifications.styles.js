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

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const Title = styled.h2`
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
`;

export const MarkAll = styled.button`
  border: none;
  background: transparent;
  color: ${(p) => p.$color || "#2563eb"};
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  padding: 6px 0;

  &:disabled {
    color: #94a3b8;
    cursor: default;
  }
`;

export const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Item = styled.article`
  border: 1px solid ${(p) => (p.$unread ? "#bfdbfe" : "#e2e8f0")};
  background: ${(p) => (p.$unread ? "#eff6ff" : "#fff")};
  border-radius: 10px;
  padding: 10px 12px;
  cursor: pointer;
  height: auto;
  min-height: 0;
`;

export const ItemTitle = styled.div`
  font-weight: 700;
  font-size: 15px;
  color: #0f172a;
  width: 100%;
  white-space: normal;
  overflow-wrap: break-word;
`;

export const ItemBody = styled.p`
  margin: 4px 0 0;
  font-size: 14px;
  line-height: 1.5;
  color: #334155;
  width: 100%;
  white-space: normal;
  overflow-wrap: break-word;
`;

export const ItemTime = styled.div`
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.3;
  color: #64748b;
`;

export const DeleteAll = styled.button`
  border: none;
  background: transparent;
  color: #dc2626;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  padding: 6px 0;

  &:disabled {
    color: #94a3b8;
    cursor: default;
  }
`;

export const Pager = styled.div`
  margin-top: 16px;

  .paginationBttn {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 4px 0 0;
  }

  .active a {
    background: ${(p) => p.$color || "#2563eb"};
    color: #fff;
  }

  .paginationDisabled a {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .paginationBttn a {
    display: inline-block;
    padding: 6px 12px;
    border: 1px solid ${(p) => p.$color || "#2563eb"};
    border-radius: 12px;
    cursor: pointer;
    color: #0f172a;
  }
`;

export const Empty = styled.p`
  margin: 24px 0;
  text-align: center;
  color: #64748b;
  font-size: 14px;
`;
