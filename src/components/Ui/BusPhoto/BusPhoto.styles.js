import styled from "styled-components";

export const BusPhotoWrapper = styled.div`
  padding: 20px 0px;
  display: grid;
  grid-template-columns: 48% 48%;
  grid-gap: 4%;
`;

export const BusImage = styled.img`
  width: 100%;
  aspect-ratio: 3 / 2;
  border-radius: 50% / 50%;
  object-fit: cover;
  display: block;
  background: #f5f5f5;
`;
