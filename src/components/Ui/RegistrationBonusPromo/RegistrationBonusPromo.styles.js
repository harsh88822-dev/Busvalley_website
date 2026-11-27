import styled from "styled-components";

export const PromoBanner = styled.aside`
  margin: 0 0 16px;
  padding: 18px 20px;
  border-radius: 14px;
  border: 1px solid ${(p) => p.$accentBorder || "#bfdbfe"};
  background: linear-gradient(
    135deg,
    ${(p) => p.$accentSoft || "#eff6ff"} 0%,
    #ffffff 70%
  );
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px 18px;
  box-sizing: border-box;

  @media (max-width: 640px) {
    padding: 16px;
    margin-bottom: 12px;
  }
`;

export const PromoCopy = styled.div`
  flex: 1 1 220px;
  min-width: 0;
`;

export const PromoTitle = styled.p`
  margin: 0 0 6px;
  font-size: 1.05rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
`;

export const PromoSubtitle = styled.p`
  margin: 0;
  font-size: 0.92rem;
  color: #475569;
  line-height: 1.45;
`;

export const PromoActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
`;

export const PromoCta = styled.button`
  appearance: none;
  border: none;
  cursor: pointer;
  padding: 10px 18px;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  color: ${(p) => p.$textColor || "#ffffff"};
  background: ${(p) => p.$bg || "#2563eb"};
  transition: filter 0.15s ease, transform 0.15s ease;

  &:hover {
    filter: brightness(0.95);
  }

  &:active {
    transform: scale(0.98);
  }
`;

export const PromoDismiss = styled.button`
  appearance: none;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #64748b;
  cursor: pointer;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 500;

  &:hover {
    background: #f8fafc;
    color: #334155;
  }
`;
