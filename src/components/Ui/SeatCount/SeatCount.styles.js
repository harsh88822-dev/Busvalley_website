import styled from "styled-components";

export const SelectionArea = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 20px;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05);

  @media (max-width: 480px) {
    padding: 12px;
    gap: 12px;
    border-radius: 12px;
  }
`;

export const MainTitle = styled.h3`
  font-size: 14px;
  font-weight: 800;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #e2e8f0;
`;

export const ClassGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: white;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid #f1f5f9;
  box-sizing: border-box;
  width: 100%;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);

  @media (max-width: 480px) {
    padding: 10px;
  }
`;

export const ClassLabel = styled.span`
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const ChipsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  overflow: hidden;
`;

export const SeatChip = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  background: white;
  border: 1.5px solid #cbd5e1;
  padding: 5px 10px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  color: #334155;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
  box-sizing: border-box;
  word-break: break-word;

  span {
    line-height: 1;
  }

  &:hover {
    border-color: #3b82f6;
    background: #eff6ff;
    color: #1d4ed8;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
  }
`;

export const RemoveBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  border: none;
  padding: 2px;
  border-radius: 12px;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;

  &:hover {
    background: #fee2e2;
    color: #ef4444;
  }

  &:active {
    transform: scale(0.9);
  }
`;

export const NoSelectionText = styled.div`
  font-size: 13px;
  color: #94a3b8;
  font-style: italic;
  text-align: center;
  padding: 16px 0;

  @media (max-width: 480px) {
    padding: 10px 0;
    font-size: 12px;
  }
`;

export const SectionHeader = styled.div`
  // Keeping for compatibility with previous plan if needed
`;
