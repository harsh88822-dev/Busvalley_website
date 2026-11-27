import styled from "styled-components";

export const BilingualLabelWrapper = styled.span`
  display: inline-flex;
  flex-direction: column;
  gap: 1px;
  line-height: 1.2;
  text-align: ${(props) => props.$align || "inherit"};
  align-items: ${(props) =>
    props.$align === "center"
      ? "center"
      : props.$align === "right"
        ? "flex-end"
        : "flex-start"};
`;

export const BilingualEn = styled.span`
  text-transform: uppercase;
  font-size: ${(props) =>
    props.$size === "lg" ? "0.72rem" : props.$size === "sm" ? "0.58rem" : "0.64rem"};
  font-weight: 700;
  letter-spacing: 0.08em;
  color: ${(props) => props.$color || "#64748b"};
`;

export const BilingualAr = styled.span`
  font-size: ${(props) =>
    props.$size === "lg" ? "0.82rem" : props.$size === "sm" ? "0.68rem" : "0.74rem"};
  font-weight: 600;
  color: ${(props) => props.$color || "#475569"};
  direction: rtl;
  unicode-bidi: plaintext;
`;
