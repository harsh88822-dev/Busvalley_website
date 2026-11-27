import { useMemo } from "react";
import { useSelector } from "react-redux";
import { IoClose } from "react-icons/io5";
import languageData from "../../../lib/lang.config.json";
import {
  SelectionArea,
  SectionHeader,
  ClassGroup,
  ClassLabel,
  ChipsContainer,
  SeatChip,
  RemoveBtn,
  NoSelectionText,
  MainTitle
} from "./SeatCount.styles.js";

const SeatCount = ({
  selectedSeatNumbers = [],
  onRemoveSeat,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";

  // Group seats by class
  const groupedSeats = useMemo(() => {
    return selectedSeatNumbers.reduce((acc, seat) => {
      const className = seat.seatClassName || "Economy";
      if (!acc[className]) {
        acc[className] = [];
      }
      acc[className].push(seat);
      return acc;
    }, {});
  }, [selectedSeatNumbers]);

  const hasSelection = selectedSeatNumbers.length > 0;
  const title = languageData?.booking_page_selected_seats_title?.[lang] || "SELECTED SEATS";
  const noSeatsText = languageData?.booking_page_no_seats_selected?.[lang] || "No seats selected yet. Please tap on a seat to select.";

  return (
    <SelectionArea>
      <MainTitle>{title}</MainTitle>

      {!hasSelection ? (
        <NoSelectionText>{noSeatsText}</NoSelectionText>
      ) : (
        Object.entries(groupedSeats).map(([className, seats]) => (
          <ClassGroup key={className}>
            <ClassLabel>{className.toUpperCase()}</ClassLabel>
            <ChipsContainer>
              {seats.map((seat) => (
                <SeatChip key={seat.seatNumber}>
                  <span>{seat.seatNumber}</span>
                  <RemoveBtn
                    onClick={() => onRemoveSeat(seat.seatNumber, seat.seatClassName || "Economy")}
                    aria-label={`Remove seat ${seat.seatNumber}`}
                  >
                    <IoClose size={14} />
                  </RemoveBtn>
                </SeatChip>
              ))}
            </ChipsContainer>
          </ClassGroup>
        ))
      )}
    </SelectionArea>
  );
};

export default SeatCount;
