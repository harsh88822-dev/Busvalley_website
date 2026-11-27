import { Link } from "react-router-dom";
import Slider from "react-slick";
import styled from "styled-components";
import SinglePhoto from "../SinglePhoto";

export const JournySection = styled.div`
  content-visibility: auto;
  contain-intrinsic-size: auto 420px;
`;

export const StyledSlider = styled(Slider)`
  position: relative;
  margin: 0 -0.5rem;
  padding-bottom: 0.5rem;

  .slick-slide > div {
    height: 100%;
  }

  .slick-prev,
  .slick-next {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    cursor: pointer;
    position: absolute;
    top: 42%;
    z-index: 3;
    display: flex !important;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
    transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;

    &:hover {
      transform: scale(1.06);
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
      background: #f8fafc;
    }

    &::before {
      display: none;
    }

    img {
      width: 14px;
      height: 14px;
      opacity: 0.85;
    }
  }

  .slick-prev {
    left: -6px;

    img {
      transform: rotate(180deg);
    }

    @media (min-width: 768px) {
      left: -18px;
    }
  }

  .slick-next {
    right: -6px;

    @media (min-width: 768px) {
      right: -18px;
    }
  }
`;

export const SliderWrapper = styled.div`
  position: relative;
  margin: 0;
  overflow: hidden;
  padding: clamp(2rem, 4vw, 3rem) clamp(1rem, 4vw, 1.5rem);
  background:
    radial-gradient(circle at top right, rgba(59, 130, 246, 0.08), transparent 28%),
    radial-gradient(circle at bottom left, rgba(16, 185, 129, 0.07), transparent 24%),
    linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(148, 163, 184, 0.18) 1px, transparent 1px);
    background-size: 22px 22px;
    opacity: 0.35;
    pointer-events: none;
  }
`;

export const InnerJournyCard = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0 0.5rem;
  border-radius: 20px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid rgba(226, 232, 240, 0.95);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
  transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;

  &:hover {
    transform: translateY(-6px);
    border-color: rgba(191, 219, 254, 0.9);
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
  }
`;

export const PhotoAndLocation = styled.div`
  position: relative;
  height: clamp(168px, 22vw, 196px);
  width: 100%;
  overflow: hidden;
`;

export const ImageWrap = styled.div`
  width: 100%;
  height: 100%;
  overflow: hidden;

  ${InnerJournyCard}:hover & img {
    transform: scale(1.05);
  }
`;

export const Image = styled(SinglePhoto)`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.45s ease;
`;

export const ImageOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(15, 23, 42, 0.08) 0%,
    rgba(15, 23, 42, 0.02) 38%,
    rgba(15, 23, 42, 0.55) 100%
  );
  pointer-events: none;
`;

export const RouteBanner = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  padding: 0.85rem 0.95rem 0.95rem;
  color: #ffffff;
  text-align: center;
  font-size: clamp(0.78rem, 1.4vw, 0.92rem);
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.35;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.35);
  unicode-bidi: plaintext;
`;

export const BusCategoryBadge = styled.span`
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  background: ${(props) => props.$accent || "#2563eb"};
  color: #fff;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: clamp(0.68rem, 1.1vw, 0.78rem);
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
  max-width: calc(100% - 5.5rem);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  [dir="rtl"] & {
    right: auto;
    left: 12px;
  }
`;

export const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1rem 1rem 1.1rem;
  flex: 1;
`;

export const CompanyRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-width: 0;
`;

export const CompanyName = styled.h4`
  margin: 0;
  font-size: clamp(0.92rem, 1.5vw, 1rem);
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  unicode-bidi: plaintext;
`;

export const SeatsChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  padding: 5px 10px;
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
  font-size: clamp(0.72rem, 1.1vw, 0.82rem);
  font-weight: 700;
  white-space: nowrap;
`;

export const TripLabel = styled.span`
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f8fafc;
  color: #64748b;
  border: 1px solid #e2e8f0;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
`;

export const CardFooter = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: auto;
  padding-top: 0.85rem;
  border-top: 1px solid #f1f5f9;
  min-width: 0;
`;

export const PriceBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 0;
`;

export const PriceLabel = styled.span`
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

export const Price = styled.div`
  margin: 0;
  font-size: clamp(0.92rem, 1.6vw, 1.05rem);
  font-weight: 800;
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${(props) => props.$color || "#2563eb"};

  span {
    font-size: 0.78em;
    font-weight: 700;
    margin-right: 0.2rem;
  }
`;

export const BookingBtn = styled(Link)`
  text-transform: capitalize;
  background: ${(props) => props.btnbgcolor || "#4a90e2"};
  color: ${(props) => props.btntextcolor || "#ffffff"};
  padding: 8px 12px;
  border-radius: 12px;
  border: none;
  font-size: 12px;
  font-weight: 700;
  flex: 0 0 auto;
  max-width: 46%;
  min-width: 0;
  text-align: center;
  box-shadow: 0 4px 12px rgba(74, 144, 226, 0.25);
  transition: all 0.2s ease;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  cursor: pointer;
  box-sizing: border-box;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(74, 144, 226, 0.35);
    background: ${(props) => props.btnbghvcolor || "#3a7bc8"};
    color: ${(props) => props.btntextcolor || "#ffffff"};
  }

  @media (max-width: 576px) {
    padding: 7px 10px;
    font-size: 11px;
    border-radius: 12px;
  }
`;

/* Legacy exports kept for skeleton compatibility */
export const Location = RouteBanner;
export const Text = CardFooter;
export const Trip = TripLabel;
export const BusDetails = CompanyRow;
export const BusType = CompanyName;
export const BusSeats = SeatsChip;

export const SectionAccent = styled.div`
  width: 72px;
  height: 4px;
  border-radius: 999px;
  margin: -0.35rem auto 1.35rem;
  background: linear-gradient(90deg, #2563eb 0%, #10b981 100%);
  opacity: 0.9;
`;
