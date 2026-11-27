import styled, { keyframes } from "styled-components";

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
`;

export const ScrollUpButton = styled.button`
  cursor: pointer;
  width: 44px;
  height: 44px;
  position: fixed;
  bottom: 24px;
  right: 24px;
  left: auto;
  z-index: 1000;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  border: none;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(59, 130, 246, 0.45);
    animation: ${bounce} 1s ease-in-out infinite;
  }

  @media (max-width: 768px) {
    width: 40px;
    height: 40px;
    bottom: max(20px, env(safe-area-inset-bottom, 0));
    right: max(20px, env(safe-area-inset-right, 0));
    border-radius: 50%;
  }

  html[dir="rtl"] & {
    right: auto;
    left: max(24px, env(safe-area-inset-left, 0));
  }
  @media (max-width: 768px) {
    html[dir="rtl"] & {
      right: auto;
      left: max(20px, env(safe-area-inset-left, 0));
    }
  }
`;

export const ArrowIcon = styled.img`
  width: 20px;
  height: 20px;
  filter: brightness(0) invert(1);
`;
