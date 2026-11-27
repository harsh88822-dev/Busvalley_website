import Popup from "reactjs-popup";
import styled from "styled-components";

export const Wrapper = styled.div`
  background: #ffffff;
  border: 1px solid #e5e7eb;
  padding: 0;
  margin-bottom: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  }
`;

export const FirstRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 2px dashed #f3f4f6;
  position: relative;

  /* Create the ticket "notch" effect */
  &::after, &::before {
    content: '';
    position: absolute;
    bottom: -8px;
    width: 16px;
    height: 16px;
    background: #f4f6f9; /* Match page background */
    border-radius: 50%;
    border: 1px solid #e5e7eb;
  }
  &::before { left: -9px; border-right-color: transparent; border-top-color: transparent; transform: rotate(45deg); }
  &::after { right: -9px; border-left-color: transparent; border-bottom-color: transparent; transform: rotate(45deg); }

  @media (max-width: 576px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 16px;
  }
`;

export const TicketBookingIdTitle = styled.div`
  display: inline-block;
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  color: #6b7280;
  letter-spacing: 0.5px;
  margin-right: 6px;
`;

export const SecondRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 20px 24px;
  gap: 16px;
  background: #fafbfc;

  @media (max-width: 576px) {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px;
  }
`;

export const Location = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: #111827;
`;

export const TicketId = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: #1f2937;
  background: #f3f4f6;
  padding: 6px 12px;
  border-radius: 6px;
`;

export const DateAndTime = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const Date = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const Time = styled.div`
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
`;

export const ButtonWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

export const Btn = styled.button`
  ${(props) => ` 
  padding: 8px 16px;
  background: ${props.btnbgcolor};
  transition: all 0.2s ease;
  &&:hover {
    background: ${props.btnbghvcolor};
    transform: translateY(-1px);
  }
  color: ${props.btntextcolor};
  border: none;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  `}
`;

// test start

export const StyledPopup = styled(Popup)`
  &-overlay {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    width: 100% !important;
    height: 100% !important;
    background: rgba(0, 0, 0, 0.6) !important;
    backdrop-filter: blur(4px);
    z-index: 9999 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }

  &-content {
    position: fixed !important;
    top: 50% !important;
    left: 50% !important;
    transform: translate(-50%, -50%) !important;
    background: #ffffff;
    color: #1f2937;
    width: 480px;
    max-width: 92vw;
    max-height: 90vh;
    overflow-y: auto;
    padding: 0;
    border-radius: 20px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    z-index: 10000 !important;
    animation: modalSlideIn 0.3s ease-out;

    @keyframes modalSlideIn {
      from {
        opacity: 0;
        transform: translate(-50%, -48%);
      }
      to {
        opacity: 1;
        transform: translate(-50%, -50%);
      }
    }

    /* Tablet */
    @media (max-width: 768px) {
      width: 90vw;
      max-width: 90vw;
      border-radius: 16px;
    }

    /* Mobile */
    @media (max-width: 480px) {
      width: 95vw;
      max-width: 95vw;
      max-height: 85vh;
      border-radius: 12px;
    }

    /* Small mobile */
    @media (max-width: 360px) {
      width: 98vw;
      max-width: 98vw;
      border-radius: 10px;
    }

    .popup-arrow {
      display: none;
    }

    /* Custom scrollbar for modal content */
    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 3px;
    }
    &::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 3px;
    }
    &::-webkit-scrollbar-thumb:hover {
      background: #a1a1a1;
    }
  }
`;

export const Modal = styled.div`
  font-size: 14px;
  position: relative;
  width: 100%;
`;

export const ModalHeader = styled.div`
  background: linear-gradient(135deg, ${props => props.bgColor || '#4f46e5'} 0%, ${props => props.bgColorHover || '#6366f1'} 100%);
  padding: 28px 32px;
  color: white;
  text-align: center;

  @media (max-width: 480px) {
    padding: 24px 20px;
  }
`;

export const ModalTitle = styled.h3`
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.3px;

  @media (max-width: 480px) {
    font-size: 18px;
  }
`;

export const ModalSubtitle = styled.p`
  margin: 10px 0 0 0;
  font-size: 14px;
  opacity: 0.9;
  line-height: 1.4;

  @media (max-width: 480px) {
    font-size: 13px;
    margin-top: 8px;
  }
`;

export const Content = styled.div`
  width: 100%;
  padding: 28px;
  box-sizing: border-box;

  @media (max-width: 480px) {
    padding: 20px 16px;
  }
`;

export const Close = styled.button`
  cursor: pointer;
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  right: 16px;
  top: 16px;
  font-size: 20px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  border: none;
  color: white;
  transition: all 0.2s ease;
  z-index: 10;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: rotate(90deg);
  }

  @media (max-width: 480px) {
    width: 32px;
    height: 32px;
    right: 12px;
    top: 12px;
    font-size: 18px;
  }
`;

export const RatingWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 24px;
  padding: 24px 20px;
  background: #f9fafb;
  border-radius: 12px;
  border: 1px solid #e5e7eb;

  label {
    font-size: 16px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 16px;
    text-align: center;
  }

  .react-simple-star-rating {
    svg {
      transition: transform 0.2s ease;
      
      &:hover {
        transform: scale(1.15);
      }
    }
  }

  @media (max-width: 480px) {
    padding: 18px 16px;
    margin-bottom: 20px;

    label {
      font-size: 14px;
      margin-bottom: 12px;
    }
  }
`;

export const CommentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 24px;

  label {
    font-size: 15px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 10px;
  }

  textarea {
    width: 100%;
    min-height: 120px;
    padding: 14px 16px;
    border: 2px solid #e5e7eb;
    border-radius: 12px;
    font-size: 14px;
    font-family: inherit;
    resize: vertical;
    transition: all 0.2s ease;
    box-sizing: border-box;

    &:focus {
      outline: none;
      border-color: ${props => props.focusColor || '#4f46e5'};
      box-shadow: 0 0 0 3px ${props => props.focusColor ? `${props.focusColor}20` : 'rgba(79, 70, 229, 0.12)'};
    }

    &::placeholder {
      color: #9ca3af;
    }
  }

  @media (max-width: 480px) {
    margin-bottom: 20px;

    label {
      font-size: 14px;
      margin-bottom: 8px;
    }

    textarea {
      min-height: 100px;
      padding: 12px 14px;
      font-size: 14px;
      border-radius: 10px;
    }
  }
`;

export const SubmitBtnWrapper = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 8px;

  @media (max-width: 480px) {
    flex-direction: column-reverse;
    gap: 10px;
    
    button {
      width: 100%;
      justify-content: center;
      padding: 12px 16px;
    }
  }
`;

export const SubmitBtn = styled.button`
  ${(props) => ` 
  padding: 10px 20px;
  background: ${props.btnbgcolor};
  transition: 0.4s;
  &&:hover {
    background: ${props.btnbghvcolor};
  }
  color: ${props.btntextcolor};
  border: none;
  border-radius: 12px;
  font-size: 14px;
  cursor: pointer;
  margin-right: 10px;
  `}
`;

export const PaymentBtns = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
`;

export const SinglePayment = styled.li`
  margin-bottom: 10px;
`;
export const PaymentList = styled.ul`
  display: flex;
  align-items: center;
  margin: 0px;
  padding: 0px;
  margin-top: 20px;
  li {
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 20px;
    label {
      cursor: pointer;
    }
  }
`;
export const Input = styled.input`
  background: red;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  margin-right: 10px;
  cursor: pointer;
`;
export const PaymentBtn = styled.button`
  padding: 10px 20px;
  border-radius: 12px;
  margin-top: 20px;
  border: none;
  cursor: pointer;
`;
export const PaymentWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
`;
export const Textarea = styled.textarea`
  width: 96%;
`;

export const PanelCloseWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 12px 24px;
  background: #f8f9fa;
  border-top: 1px solid #e5e7eb;
`;

export const CloseBtn = styled.button`
  ${(props) => `
    padding: 8px 20px;
    background: ${props.btnbgcolor || '#6b7280'};
    transition: all 0.2s ease;
    &&:hover {
      background: ${props.btnbghvcolor || '#4b5563'};
      transform: translateY(-1px);
    }
    color: ${props.btntextcolor || '#ffffff'};
    border: none;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
  `}
`;

export const CancelConfirmOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

export const CancelConfirmBox = styled.div`
  background: #ffffff;
  border-radius: 14px;
  padding: 28px 24px 22px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  text-align: center;
`;

export const CancelConfirmTitle = styled.p`
  font-size: 17px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 22px 0;
  line-height: 1.5;
`;

export const CancelConfirmBtnRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
`;

export const CancelConfirmBtnSecondary = styled.button`
  padding: 10px 22px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  background: #e5e7eb;
  color: #374151;
  transition: opacity 0.15s;
  &:hover:not(:disabled) {
    opacity: 0.9;
  }
  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

export const CancelConfirmBtnPrimary = styled.button`
  padding: 10px 22px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  background: ${(p) => p.bg || "#dc2626"};
  color: #fff;
  transition: opacity 0.15s;
  &:hover:not(:disabled) {
    opacity: 0.9;
  }
  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;
