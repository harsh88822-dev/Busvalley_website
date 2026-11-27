import styled, { css } from "styled-components";

export const Container = styled.div`
  padding: 12px 0 4px;
  font-size: 13px;
  color: #0f172a;
`;

export const PolicyTitle = styled.h4`
  margin: 0 0 14px;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 8px;

  &::before {
    content: "";
    width: 4px;
    height: 18px;
    border-radius: 4px;
    background: ${(props) => props.$accent || "#2563eb"};
    flex-shrink: 0;
  }
`;

export const PolicyCard = styled.div`
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
  background: #fff;
`;

export const CancellationTimeCell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  line-height: 1.4;
`;

export const TimeLabel = styled.span`
  font-size: 0.92rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
`;

export const CancellationDateTime = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 500;
  color: #64748b;

  svg {
    flex-shrink: 0;
    font-size: 0.75rem;
    color: ${(props) => props.$accent || "#2563eb"};
    opacity: 0.85;
  }
`;

const refundVariant = {
  high: css`
    background: #ecfdf5;
    color: #047857;
    border: 1px solid #a7f3d0;
  `,
  medium: css`
    background: #fffbeb;
    color: #b45309;
    border: 1px solid #fde68a;
  `,
  low: css`
    background: #fff7ed;
    color: #c2410c;
    border: 1px solid #fed7aa;
  `,
};

export const RefundBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 108px;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;

  ${(props) => refundVariant[props.$variant] || refundVariant.medium}

  @media (max-width: 576px) {
    min-width: 0;
    padding: 6px 12px;
    font-size: 0.78rem;
    white-space: normal;
  }
`;

export const NoRefundBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 108px;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 800;
  color: #b91c1c !important;
  background: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  @media (max-width: 576px) {
    min-width: 0;
    padding: 6px 12px;
    font-size: 0.78rem;
  }
`;

export const NoRefundRow = styled.tr`
  td {
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%) !important;
    color: #ffffff !important;
    font-weight: 700;
    border-bottom: none !important;
  }

  ${TimeLabel} {
    color: #ffffff !important;
  }

  ${CancellationDateTime} {
    color: rgba(255, 255, 255, 0.92) !important;

    svg {
      color: #ffffff !important;
      opacity: 0.9;
    }
  }

  ${NoRefundBadge} {
    color: #b91c1c !important;
    background: #ffffff !important;
  }
`;

export const PolicyTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: #fff;

  th,
  td {
    padding: 14px 16px;
    vertical-align: middle;
  }

  th {
    background: ${(props) => props.$accent || "#2563eb"};
    font-size: 0.78rem;
    font-weight: 700;
    color: #fff;
    text-align: center;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    border: none;
  }

  th:first-child {
    text-align: start;
    padding-inline-start: 18px;
  }

  tbody tr:not(:last-child) td {
    border-bottom: 1px solid #f1f5f9;
  }

  tbody tr:nth-child(even):not(${NoRefundRow}) td {
    background: #fafbfc;
  }

  td:first-child {
    text-align: start;
    width: 62%;
  }

  td:last-child {
    text-align: center;
    width: 38%;
  }

  @media (max-width: 576px) {
    th,
    td {
      padding: 12px 14px;
    }

    th {
      font-size: 0.7rem;
    }
  }
`;

export const EmptyState = styled.div`
  color: #64748b;
  font-style: italic;
  font-size: 0.9rem;
  padding: 16px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px dashed #cbd5e1;
`;
