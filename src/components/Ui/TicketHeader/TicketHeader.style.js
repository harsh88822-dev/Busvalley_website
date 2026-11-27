import styled from "styled-components";

export const UserInformation = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  
  @media (max-width: 992px) {
    flex-direction: column;
    padding-top: 20px;
    gap: 16px;
  }
`;
export const UserImgWrraper = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  position: relative;
  flex-shrink: 0;
  
  @media (max-width: 992px) {
    margin: 0 auto;
  }
`;
export const UserImg = styled.img`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
`;
export const EditIconWrapper = styled.label`
  position: absolute;
  content: "";
  right: 9px;
  bottom: 6px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: white;
  padding: 4px;
  cursor: pointer;
`;
export const EditIcon = styled.img`
  width: 100%;
  height: 100%;
  border-radius: 50%;
`;
export const ImageInput = styled.input`
  display: none;
`;
export const UserName = styled.h4`
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  color: #111827;
  @media (max-width: 992px) {
    text-align: center;
  }
`;
export const UserTag = styled.h5`
  font-size: 20px;
  font-weight: 400;
  margin: 0;
  color: white;
  @media (max-width: 992px) {
    color: #000;
    text-align: center;
  }
`;
