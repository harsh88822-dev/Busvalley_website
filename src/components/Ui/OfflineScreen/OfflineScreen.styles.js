import styled from "styled-components";

export const OfflineWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  padding: 24px;
  text-align: center;
`;

export const OfflineCard = styled.div`
  max-width: 400px;
  padding: 40px 32px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4);
`;

export const OfflineIcon = styled.div`
  width: 80px;
  height: 80px;
  margin: 0 auto 24px;
  background: rgba(248, 250, 252, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: #94a3b8;
`;

export const OfflineTitle = styled.h1`
  margin: 0 0 12px;
  font-size: 1.5rem;
  font-weight: 700;
  color: #f8fafc;
  line-height: 1.3;
`;

export const OfflineMessage = styled.p`
  margin: 0 0 28px;
  font-size: 1rem;
  color: #94a3b8;
  line-height: 1.6;
`;

export const RetryButton = styled.button`
  padding: 12px 28px;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  background: ${(props) => props.bgColor || "#3b82f6"};
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(59, 130, 246, 0.5);
  }

  &:active {
    transform: translateY(0);
  }
`;
