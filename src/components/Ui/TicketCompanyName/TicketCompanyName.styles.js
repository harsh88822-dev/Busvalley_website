import styled from "styled-components";

/** Use div (not h4) — global h4 letter-spacing breaks Arabic cursive. */
export const CompanyNameRoot = styled.div`
  padding: 0;
  margin: 0;
  text-align: center;
  font-size: clamp(1.1rem, 2vw, 1.45rem);
  font-weight: 700;
  color: ${(props) => props.$accent || "#1e293b"};
  line-height: 1.45;
  letter-spacing: 0 !important;
  text-transform: none !important;
  font-family: "Noto Naskh Arabic", "Segoe UI", Tahoma, "Arial", sans-serif;
  font-feature-settings: "liga" 1, "calt" 1;
  font-variant-ligatures: normal;
  unicode-bidi: plaintext;
  word-spacing: normal;
  white-space: pre;

  .arabic-word-gap {
    display: inline-block;
    min-width: 0.35em;
  }

  @media (max-width: 768px) {
    font-size: clamp(1rem, 4.5vw, 1.15rem);
    line-height: 1.4;
    text-align: left;
    padding: 0;
  }
`;

export const CompanyNameInline = styled(CompanyNameRoot)`
  font-size: 1.05rem;
  margin-bottom: 12px;
  padding: 10px 14px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
`;
