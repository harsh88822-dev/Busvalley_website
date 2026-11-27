import styled from "styled-components";

export const Container = styled.div`
  padding: clamp(25px, 4vw, 40px) 0px;
  text-align: center;
`;

export const Header = styled.h3`
  margin: 0;
  padding: 0;
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 700;
  color: #1a1a2e;
  letter-spacing: -0.5px;
  line-height: 1.2;
`;

export const SubHeader = styled.p`
  margin: 10px 0 0 0;
  padding: 0;
  font-size: clamp(0.875rem, 1.5vw, 1rem);
  color: #6b7280;
  font-weight: 400;
  line-height: 1.5;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;
