import styled from "styled-components";

/** Centered QR block — sits between passenger info and journey details. */
export const QrWrapper = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin: 0 0 20px;
  padding: 16px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-sizing: border-box;

  canvas,
  img {
    display: block;
    width: 200px;
    height: 200px;
    max-width: 100%;
  }

  @media (max-width: 768px) {
    margin: 0 0 16px;
    padding: 14px;

    canvas,
    img {
      width: 180px;
      height: 180px;
    }
  }

  @media (max-width: 480px) {
    margin: 0 0 14px;
    padding: 12px;
    border-radius: 12px;

    canvas,
    img {
      width: 160px;
      height: 160px;
    }
  }

  @media print {
    margin: 8px 0 12px;
    padding: 8px;
    border: none;
    box-shadow: none;

    canvas,
    img {
      width: 160px;
      height: 160px;
    }
  }
`;

export const QrImage = styled.img`
  object-fit: contain;
`;
