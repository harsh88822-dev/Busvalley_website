import styled from "styled-components";
import SinglePhoto from "./../SinglePhoto/index";

export const SocialMediaUl = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  li {
    padding: 0;
  }
`;

export const SocialMediaLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(255, 255, 255, 0.1);

  &:hover {
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    border-color: transparent;
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(59, 130, 246, 0.35);
  }
`;

export const SocialImage = styled(SinglePhoto)`
  width: 18px;
  height: 18px;
  border-radius: 0;
  display: block;
  filter: brightness(0) invert(1);
  opacity: 0.8;
  transition: opacity 0.3s ease;

  ${SocialMediaLink}:hover & {
    opacity: 1;
  }
`;
